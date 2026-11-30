# Historical base (nodax-baileys) attribution and source notes

XADON lineage (ex nodax-baileys) is an independent derivative package. It is not an official Baileys project, WhatsApp product, or release by any of the upstream maintainers.

## Source projects

- **Baileys upstream:** [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys). The core library, protocol code, and generated WhatsApp types descend from this project. MIT licensed.
- **Primary base:** [itsliaaa/baileys](https://github.com/itsliaaa/baileys), source snapshot `b07993d` (2026-11-14). It retains this fork's API and feature set. MIT licensed; its `NOTICE.md` is included.
- **Selected additive helpers:** [vanSnowi/baileys](https://github.com/vanSnowi/baileys), source snapshot `b911f47` (2026-10-20). The `richMenu` and experimental `sendHtml` helper concepts are adapted into `lib/Socket/rich-message.js`. MIT licensed.

The copyright notices and MIT grant are retained in `LICENSE`. Do not remove the upstream notices when redistributing or publishing this package.

## Excluded source

No source code or package from [crysnovax/plogme](https://github.com/crysnovax/plogme) was copied or installed. The repository was not publicly cloneable during preparation, and the [GitHub Advisory Database](https://github.com/advisories/GHSA-q276-hmjg-47qw) reports that `plogme` versions 1.0.0 through 1.0.3 contained forced newsletter-follow behavior and host fingerprint reporting, with no patched versions listed for those affected releases. It has no dependency on `plogme` or `@crysnovax/baileys`.

## Feature selection

It preserves the base package's documented functionality. It adds `sock.richMenu()` and experimental `sock.sendHtml()` based on the vanSnowi fork's rich-response feature. Other vanSnowi-specific behavior such as `isSecret` and `protected` device-targeting flags was not merged; those alter message delivery semantics and need separate protocol review. No silent channel-follow behavior, host fingerprint reporting, obfuscated code, or promotional destination from plogme or source examples is included.
