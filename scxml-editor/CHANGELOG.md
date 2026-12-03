# Changelog

### Stage 73 SCXML processor aliases and protected system variables
- Accept the canonical SCXML Event I/O Processor URI for send and invoke processing.
- Make `_event` undefined outside event processing instead of synthesizing an empty platform event.
- Protect `_event`, `_sessionid`, `_name`, and `_ioprocessors` from assignment and raise `error.execution` through existing executable-content handling.

### Stage 74 processor URI normalization and strict send-delay failure
- Normalize the no-trailing-slash W3C SCXML processor URI for send and invoke.
- Treat malformed literal `delay` values as synchronous `error.execution` instead of silently scheduling at zero milliseconds.
- Preserve executable-content abandonment and prevent effects from being emitted after failed send validation.

#### Stage 75.1 W3C resource-root correction
- Separate W3C test discovery from supporting-resource discovery.
- For the w3c-ecma profile, index resources from the suite parent while selecting tests only from the profile directory.
- Add `--resource-root` for nonstandard corpus layouts.
- Preserve shared invoke, script, and data URI aliases without counting helper SCXML files as test cases.

#### Stage 125.3 new blank document initialization
- Initialize a blank or whitespace-only `.scxml` file with the required XML declaration and SCXML 1.0 root before the graphical editor renders.
- Allow states to be added immediately to files created through the normal VS Code new-file workflow.
- Preserve non-blank malformed XML so users can inspect and repair it instead of silently replacing source.
