'use strict';

let interval = null;

function stop() {
  if (interval !== null) clearInterval(interval);
  interval = null;
}

self.addEventListener('message', ({ data }) => {
  if (data === 'stop') stop();
});

self.postMessage('ready');
interval = setInterval(() => self.postMessage('tick'), 250);
