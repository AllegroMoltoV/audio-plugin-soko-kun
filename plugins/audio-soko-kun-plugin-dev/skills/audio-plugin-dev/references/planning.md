# Planning

- The plugin and its libraries accept every sample rate that the validators try. The VST 3 validator that pluginval runs activates the plugin at rates such as 1234.5678 Hz. A refused activation fails it, and a library that aborts on an unsupported rate crashes it. Libraries are checked against this before they are chosen.
