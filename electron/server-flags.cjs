// V8 flags for the bundled Next.js server.
// Put them on argv, before server.js. Do not put them in NODE_OPTIONS.
// Electron-as-node rejects some V8 flags in NODE_OPTIONS, and the perf harness uses NODE_OPTIONS for its probe.
// --optimize-for-size lowers the server footprint after load from about 118 MB to about 70 MB (measured).
module.exports = ["--optimize-for-size"];
