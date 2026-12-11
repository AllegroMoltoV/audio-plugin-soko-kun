# Setting up from the project template

- The template's names, plugin ID, and category are replaced in every file, including `.audio-soko-kun/config.json`.
- On Windows, the project is in a short path, such as `C:\src\my-plugin`. clap-wrapper downloads the VST 3 SDK, whose submodules have paths of more than 200 characters, and the checkout fails under a deep folder.
- Agent and editor settings are committed only when intended (`agent-editor-config`).
