// input.js — keyboard and mouse for SIESTA. WASD/arrows move, Shift sneaks,
// mouse aims the olive throw, click throws, F opens the parasol, P/Esc
// pauses, R restarts the street instantly, M returns to the street map.

var Input = {
  keysDown: {}, pressedThisFrame: {},
  mouseX: VIEW_W / 2, mouseY: VIEW_H / 2,
  mouseClicked: false, anyInputSeen: false
};

function installInputListeners(canvas) {
  window.addEventListener('keydown', function (ev) {
    var k = ev.key.toLowerCase();
    if (!Input.keysDown[k]) Input.pressedThisFrame[k] = true;
    Input.keysDown[k] = true;
    Input.anyInputSeen = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) >= 0) ev.preventDefault();
    wakeAudioOnFirstInput();
  });
  window.addEventListener('keyup', function (ev) {
    Input.keysDown[ev.key.toLowerCase()] = false;
  });
  canvas.addEventListener('mousemove', function (ev) {
    var rect = canvas.getBoundingClientRect();
    Input.mouseX = (ev.clientX - rect.left) * VIEW_W / rect.width;
    Input.mouseY = (ev.clientY - rect.top) * VIEW_H / rect.height;
  });
  canvas.addEventListener('mousedown', function (ev) {
    var rect = canvas.getBoundingClientRect();
    Input.mouseX = (ev.clientX - rect.left) * VIEW_W / rect.width;
    Input.mouseY = (ev.clientY - rect.top) * VIEW_H / rect.height;
    if (ev.button === 0) Input.mouseClicked = true;
    Input.anyInputSeen = true;
    wakeAudioOnFirstInput();
  });
  canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
}

function readMovementVector() {
  var x = 0, y = 0, k = Input.keysDown;
  if (k['a'] || k['arrowleft']) x -= 1;
  if (k['d'] || k['arrowright']) x += 1;
  if (k['w'] || k['arrowup']) y -= 1;
  if (k['s'] || k['arrowdown']) y += 1;
  var len = Math.sqrt(x * x + y * y);
  if (len > 0) { x /= len; y /= len; }
  return { x: x, y: y, moving: len > 0 };
}
function isSneakHeld() { return !!(Input.keysDown['shift']); }
function wasKeyPressed(key) { return !!Input.pressedThisFrame[key]; }
function consumeClick() {
  var c = Input.mouseClicked;
  Input.mouseClicked = false;
  return c;
}
function endInputFrame() { Input.pressedThisFrame = {}; Input.mouseClicked = false; }
