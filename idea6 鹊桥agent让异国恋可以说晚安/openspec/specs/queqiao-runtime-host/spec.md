我是鹊桥主规格里的「唯一产品进程」。要判断现在有没有可被测的鹊桥服务器、或旧 `/health` 空壳算不算完成时读我。要改黄金故事、Package 字段、或 Gateway 路由清单时，去读对应 capability，别读我。

# queqiao-runtime-host Specification

## Purpose

Defines the one owned runtime that later GS-01 routes, Domain writes, and DSH agent turns must live inside. Existing `/health` probes, empty plugins, and the old overlay listener do not satisfy this capability.

## Requirements

### Requirement: Exactly one product process owns the public listener

The system MUST start as a single long-lived Node process that listens on `127.0.0.1:8787`. That process MUST be the pinned DeepSeek Harness CLI started with `--profile queqiao`. A second Queqiao API process MUST NOT exist. Stock DeepSeek Harness web MUST NOT be the product listener.

#### Scenario: Product URL is served by the pinned host
- **WHEN** an engineer starts M0 with the project start command after a clean bootstrap
- **THEN** exactly one project Node process MUST listen on `127.0.0.1:8787`
- **AND** that process command line MUST contain the pinned DeepSeek Harness CLI and `--profile queqiao`
- **AND** opening `http://127.0.0.1:8787/` MUST NOT require a second Queqiao server

#### Scenario: Empty health shells do not count
- **WHEN** a previous overlay, `/health` route, or seam probe is present from earlier experiments
- **THEN** that presence MUST NOT be accepted as this capability being complete
- **AND** completion MUST show the pinned profile loaded the Queqiao product plugin into the same process that owns `8787`

### Requirement: Pinned harness source is the only harness implementation

The system MUST run DeepSeek Harness from commit `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`. Startup MUST refuse to continue if the pinned source does not match. Queqiao workspace packages MUST NOT resolve a second runtime copy of `@deepseek-ai/dsh-*` from the product root.

#### Scenario: Wrong pin refuses to start
- **WHEN** the checked-out DeepSeek Harness commit is not `99f6f02fecdb7dff40c3fbc9470f5907c29f74ca`
- **THEN** bootstrap or start MUST exit without serving the product URL

#### Scenario: Product root does not install a second harness graph
- **WHEN** bootstrap resolves DeepSeek Harness helper modules used by Queqiao
- **THEN** those modules MUST resolve inside the pinned vendor tree
- **AND** they MUST NOT resolve from the Queqiao root `node_modules`

### Requirement: Profile composition excludes stock web

The `queqiao` profile MUST load the DeepSeek Harness base bundle and the Queqiao runtime plugin. It MUST NOT load the DeepSeek Harness web-app bundle as the product surface.

#### Scenario: Browser does not land on harness UI
- **WHEN** a person opens `http://127.0.0.1:8787/`
- **THEN** the response MUST be the Queqiao product page or a Queqiao construction page during gated construction
- **AND** it MUST NOT be stock DeepSeek Harness web UI
