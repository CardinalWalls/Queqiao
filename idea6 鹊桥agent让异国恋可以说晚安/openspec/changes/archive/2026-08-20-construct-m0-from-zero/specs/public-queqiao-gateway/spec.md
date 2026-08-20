我是 M0 施工切片：落实「公网进鹊桥、进不了 DSH」，以及 Native 与未来 EAZO 共用的 HTTP 合同。要实现 Gateway、页面，或跑 SP-05 时读我。只在改文案、或不碰暴露面时，别读我。

## Purpose

Binds this change to baseline public-boundary conclusions BL-101～105 and spike SP-05. Browsers and future renderers know only Queqiao HTTP, Queqiao viewer credentials, and renderer-safe domain ids. DeepSeek Harness identities never cross that boundary.

## ADDED Requirements

### Requirement: Browsers reach Queqiao, not stock harness

The system MUST satisfy baseline BL-101, BL-102, BL-103, BL-104, and BL-105. DeepSeek Harness `trustedHosts` MUST NOT be the Queqiao login.

#### Scenario: Public request terminates on Queqiao
- **WHEN** a browser requests the M0 product at `http://127.0.0.1:8787/`
- **THEN** the request MUST terminate on Queqiao
- **AND** it MUST NOT be sufficient to load stock DeepSeek Harness web UI
- **AND** it MUST NOT be sufficient to call stock DeepSeek Harness API as the product

#### Scenario: Queqiao owns signup
- **WHEN** A registers and later returns
- **THEN** Queqiao MUST authenticate A with its own HttpOnly cookie session
- **AND** DeepSeek Harness `trustedHosts` MUST NOT be the login that A completes
- **AND** the browser MUST NOT receive a DeepSeek Harness session id, live-handle status, raw tool registry, or raw harness transcript

### Requirement: Renderer contract is the only frontend access path

Native UI and a future EAZO renderer MUST use the same Queqiao operations: onboard, bootstrap, send agent message, create invite, and inspect invite. Frontend code MUST NOT import Domain repositories or DeepSeek Harness adapters.

#### Scenario: Bootstrap does not start an agent
- **WHEN** an authenticated browser loads home or refreshes
- **THEN** the product MUST render current Domain state from Queqiao storage
- **AND** that load MUST NOT create or resume an agent merely to paint the page

#### Scenario: Invite page does not claim B
- **WHEN** a person opens a valid invite URL with GET
- **THEN** the page MAY show whether the invite is valid
- **AND** it MUST NOT claim the partner slot
- **AND** it MUST NOT create Participant B or Agent B

#### Scenario: Human and agent share one invite capability
- **WHEN** A creates an invite from the home button or by asking the agent
- **THEN** both paths MUST produce the same product-safe invite result
- **AND** they MUST NOT implement two different invite Domain rules

### Requirement: Isolation evidence names the real topology

The system MUST satisfy SP-05 as written in `feasibility-preconditions.md`. A laptop with no harness listener MUST NOT count as a pass.

#### Scenario: Laptop silence is not the spike
- **WHEN** a local process list shows no non-loopback harness listener
- **THEN** that observation MUST NOT be recorded as a pass of SP-05
- **AND** the passing check MUST show that a public-facing request can enter Queqiao and cannot enter an internal harness endpoint
