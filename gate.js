// Preview gate: sends visitors to gate.html until they enter the password.
// ponytail: a curtain, not security; the files are public in the repo. Delete this file, its <script> tags and gate.html at launch.
if (localStorage.getItem('adria-ok') !== '1') {
  sessionStorage.setItem('adria-next', location.href);
  location.replace(new URL('gate.html', document.currentScript.src));
}
