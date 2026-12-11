# Adding a GUI

- CI runners have no GPU, so a GPU-drawn GUI needs a software renderer there. Before the real GUI is written, a prototype with the chosen library has opened its window under pluginval in CI on each operating system.
- A GUI library can embed fonts and icons in the binary. Their license texts are in the release archive (`license-notices`).
