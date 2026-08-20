我是「公网进得了鹊桥、进不了 Harness 内网」的行为规格。要部署 Gateway 或检查公网暴露面时读我。本 change 只冻这条假设，不写扫描脚本；还没点名真实部署拓扑时，别把本机没有监听当成已经过关。

## Purpose

Keeps public traffic on the Queqiao gateway and keeps the DeepSeek Harness host off the public internet.

## ADDED Requirements

### Requirement: Public clients reach Queqiao, not the harness

Any browser or internet client MUST reach Queqiao through its own gateway and API. The DeepSeek Harness host, agent loop, and session store MUST NOT be exposed as a public endpoint. Stock harness UI MUST NOT be the public product surface.

#### Scenario: Public request cannot open harness UI
- **WHEN** a client on a non-loopback address requests the product
- **THEN** the request MUST terminate on the Queqiao gateway
- **AND** it MUST NOT be sufficient to load stock DeepSeek Harness web UI or its raw API

### Requirement: Architecture verification of isolation waits for a real deployment

A network scan or listen-port check MUST NOT be recorded as proof of this requirement unless the named system under test is an actual Queqiao-plus-harness deployment topology. Absence of a harness listener on a developer laptop MUST NOT count as public isolation.

#### Scenario: Laptop scan is not production isolation
- **WHEN** a local process list shows no non-loopback harness listener
- **THEN** that observation MUST NOT be stored as a pass of public ingress isolation
- **AND** a later check MUST name the gateway and the internal harness host as the system under test
