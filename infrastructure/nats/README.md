# NATS authorization

Compose starts NATS with `nats.conf`. Every application connects with a dedicated username and password. Passwords are supplied through the Compose environment; the configuration does not contain credential values.

| User | Publish permissions | Subscribe permissions |
| --- | --- | --- |
| `uniflow_backend` | Backend repository subjects in `academic.*`, `university.announcements.*`, and `integration.*` | Eight `backend.*` command subjects and request reply inboxes |
| `service_academic` | `scheduleParser.v1.listGroupSchedules`, `scheduleParser.v1.parseGroupSchedules` | `academic.>` and request reply inboxes |
| `service_university` | None | `university.>` and request reply inboxes |
| `service_integration` | Its current University import, Academic sync/export, schedule replacement, and eight Backend command requests | `integration.>` and request reply inboxes |
| `service_schedule_parser` | Its own health request subject | `scheduleParser.>` and request reply inboxes |

Requesting clients can subscribe only to `_INBOX.>` for replies. Responders use `allow_responses` to reply to request inboxes. Service subscriptions are constrained to their owned subject namespace.

Third-party NATS clients are not present in the repository inventory. Any such client must receive a separately scoped account before it connects; it must not reuse a service credential.
