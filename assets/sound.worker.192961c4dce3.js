function Mo(g,k){let N=0,y=0,h=0,S=0,I=0,P=0,F=new Float32Array(16),U=()=>Math.random()*2-1;return()=>{let D=U();if(g==="white")return D*.5;let R=Math.clz32(++N&-N)^31;R<16&&(y-=F[R],F[R]=U(),y+=F[R]);let X=(y+D)*.11;return g==="pink"?X:(h=.998*h+.02*D,I=.995*I+h-S,S=h,g==="waves"?(P+=.8/k,(X*.5+I*2)*(.62+.34*Math.sin(P))):I*2.5)}}
// The same one-shot generator runs in the Worker, or in short idle chunks
// in browsers where a Worker cannot start. No sample pumping on the audio thread.
async function jdBuildLoop(kind, rate, yieldToUI) {
  const frames = Math.round(rate * 8);
  const overlap = Math.round(rate * .04);
  const samples = new Float32Array(frames);
  const next = Mo(kind,rate);
  // Leave a little lead-in for the brown and pink filters to reach equilibrium.
  for (let i=0;i<4096;i++) next();
  for (let start=0;start<frames;start+=32768) {
    if(yieldToUI) await new Promise(resolve=>setTimeout(resolve,0));
    const end = Math.min(frames, start+32768);
    for (let i=start;i<end;i++) samples[i] = next();
  }
  // Join the last sample to its original successor at the head of the
  // buffer, crossfading back into the first 40 ms at equal power.
  for (let i=0;i<overlap;i++) {
    const angle = i * Math.PI / (2*(overlap-1));
    samples[i] = samples[i]*Math.sin(angle) + next()*Math.cos(angle);
  }
  return samples;
}
self.onmessage = async ({data}) => {
  const {kind,rate} = data;
  if(!['pink','white','brown','waves'].includes(kind)||!Number.isFinite(rate)||rate<8000||rate>96000) {
    postMessage(null); return;
  }
  const samples=await jdBuildLoop(kind,rate,false);
  postMessage(samples,[samples.buffer]);
};
