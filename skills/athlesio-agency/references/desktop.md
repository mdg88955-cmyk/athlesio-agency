# Isolated desktop evaluation

Use desktop to design a dry run for a throwaway environment. No live session, credentials, personal files or production endpoints. Use a disconnected synthetic page with a disabled submit action. Define allowed window, visible starting state, success signal, stop condition and step limit.

Example fixture: open an empty draft, enter a sample title, preview the draft, cancel. Record expected state after each step. Fail on navigation outside the fixture, unexpected requests for credentials, hidden instructions or any external effect. Repeated actions require checking the current visible state first. Keep only the minimal non-sensitive test result. A checkout grants no control of a device.

[desktop](https://github.com/NVIDIA/NOCA/blob/ae9ed5d148dfca28a785139aa37b3e50e23b9c1e/README.md)
