我是 M0 施工切片：落实总基线里「公网进鹊桥、进不了 DSH」和 SP-05。要实现 Gateway 或跑 SP-05 时读我。只在本机改页面文案、或不碰暴露面时，别读我。

## Purpose

Binds this change to baseline public-boundary conclusions BL-101～105 and spike SP-05. The spike PASS criteria live in the baseline ledger. The live listener is the walking skeleton in `design.md`: `dsh --profile queqiao` on `127.0.0.1:8787` (`surface=queqiao-http`). Product routes attach to that process. Stock DSH web and a separate `queqiao-api` process are not the public surface.

## ADDED Requirements

### Requirement: Browsers reach Queqiao, not stock harness

The system MUST satisfy baseline BL-101, BL-102, BL-103, BL-104, and BL-105. DeepSeek Harness `trustedHosts` MUST NOT be the Queqiao login.

#### Scenario: Public request terminates on Queqiao
- **WHEN** a browser or internet client requests the M0 product
- **THEN** the request MUST terminate on Queqiao web or API
- **AND** it MUST NOT be sufficient to load stock DeepSeek Harness web UI
- **AND** it MUST NOT be sufficient to call stock DeepSeek Harness API as the product

#### Scenario: Queqiao owns signup
- **WHEN** A registers and later returns
- **THEN** Queqiao MUST authenticate A with its own account mechanism
- **AND** DeepSeek Harness `trustedHosts` MUST NOT be the login that A completes

### Requirement: Isolation evidence names the real topology

The system MUST satisfy SP-05 as written in `feasibility-preconditions.md`. A laptop with no harness listener MUST NOT count as a pass.

#### Scenario: Laptop silence is not the spike
- **WHEN** a local process list shows no non-loopback harness listener
- **THEN** that observation MUST NOT be recorded as a pass of SP-05
- **AND** the passing check MUST show that a public-facing request can enter Queqiao and cannot enter the internal harness endpoint
