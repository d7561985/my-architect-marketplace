# Accepted work is visible without another permission round

Принятое поручение на реализацию уже разрешает агенту вести эту работу в Architect. Человек наблюдает результат и решает реальные вопросы смысла; он не обязан отдельно говорить «добавь в канбан», `enqueue` или `claim`. Это применяется и к уже начатой разрешённой работе, которая оказалась невидимой на доске. Read-only запрос остаётся read-only. Доступ к серверу, предложение агента и наличие старого backlog сами по себе не являются поручением исполнять его.

## 1. Startup/resume: один переносимый контракт

Claude и Codex читают этот reference при первом входе/продолжении через skill, Z/D или `next`. SessionStart-хук — напоминание, не единственная доставка инструкции: если host не исполняет hooks, выполни тот же read-only check из установленного плагина:

```sh
node "<resolved-plugin-directory>/scripts/workflow-contract.mjs" check
```

Проектный `.architect/agent-workflow.json` хранит `contractVersion:1`, точный `projectId`, `authoritySource`, дату и hashes проверенных `AGENTS.md`/`CLAUDE.md`. Это квитанция адресного пересмотра локальных инструкций, не доказательство прав, свежего сервера, завершённой миграции или истинности текста. Нет квитанции/иная версия/изменился hash → проверь только применимую дельту, не повторяй весь аудит проекта. Ошибка или future schema сохраняются для разбора; не перезаписывай их ради тишины хука.

Договор версии 2 добавил блок «Owner decisions» (шаг 3). Квитанция версии 1 даёт одно напоминание: добавь блок, перечитай файлы и запиши квитанцию заново; остальные локальные правила ради этого повторно не пересматривай. `check` напоминает и тогда, когда в существующем AGENTS.md или CLAUDE.md нет маркера блока. Договор версии 3 так же добавил блок «Working practices and lessons» (шаг 3): квитанция версии 1 или 2 даёт одно напоминание, отсутствие любого из двух маркеров — своё. Договор версии 4 делает канон правил проекта `AGENTS.md` (шаг 3): `CLAUDE.md`, подключающий его строкой `@AGENTS.md`, несёт его блоки; `check` сообщает, если `CLAUDE.md` его не подключает, если `AGENTS.md` исключён из git или больше 32 КиБ. Договор версии 5 добавил блок «Architecture principles» (шаг 3): квитанция версии 1–4 даёт одно напоминание, отсутствие маркера — своё.

1. Прочитай текущий запрос, сохранённый checkpoint/принятые owner rules и обе локальные инструкции, если они есть. Установи точный pid по setup. Найди конкретное противоречие, например сгенерированное агентом «owner сам ставит эпики в очередь» при прямом поручении самостоятельно вести реализацию и её видимость.
2. Исправь только доказанно устаревшее правило, с источником принятого поручения и причиной. Прямое актуальное поручение владельца имеет приоритет над противоречащей старой локальной памяткой: не требуй повторного разрешения или доказательства её авторства, если новое указание однозначно. Сохрани остальные реальные ограничения владельца: read-only, release/deploy approval, запрет новых направлений, пределы данных/доступа. Новый плагин сам по себе их не отменяет. Если актуального разрешения недостаточно и происхождение запрета неизвестно, либо актуальные указания реально конфликтуют, задай один конкретный вопрос о зависимом действии; независимая разрешённая работа продолжается. Не объявляй любое неудобное правило «сгенерированным».
3. Сохрани переносимую короткую ссылку в используемых проектом `AGENTS.md`/`CLAUDE.md`: «Accepted implementation work is registered, enqueued and claimed by the agent under myarchitect references/work-visibility.md; preserve explicit owner restrictions. Workflow review: .architect/agent-workflow.json». Не создавай вторую копию всего skill и не правь установленный cache. Если проект использует только один instruction file, достаточно этого файла плюс общего receipt; второй host обязан прочитать binding и этот reference через skill.

   Там же держи короткий блок «Owner decisions» ниже — ссылку-правило, а не копию: канон — [design](../../design/SKILL.md), раздел 1, [solution-discovery.md](solution-discovery.md) и Workflow Z, шаг 1. Где маркера `<!-- my-architect:owner-decisions -->` в правилах проекта ещё нет, блок добавляет скрипт ниже; существующий не дублируется. В личный `~/.claude/CLAUDE.md` пользователя ни плагин, ни агент ничего не пишут: правило проекта живёт в проекте.

   ```markdown
   <!-- my-architect:owner-decisions -->
   ## Owner decisions
   - The level and reach of a new user-visible setting, style, rule or policy (where it lives: product, project, a group inside a project, a single item; what it applies to) is the owner's decision. Take it from the owner's words, notes and accepted specs; the current code only shows how things are now.
   - Without the owner's words: one question with options and consequences before the mockup, asked on its own when presenting, never a "decided by default" line. A new epic carries the level-and-reach line («Уровень и охват») with the owner's quote, or an open `OQ` requirement.
   - Canonical rule: my-architect skills — design, section 1; myarchitect references/solution-discovery.md and Workflow Z.
   ```

   Рядом — блок «Working practices and lessons» (договор версии 3): общие практики живут в скиле [practices](../../practices/SKILL.md), а новый урок или правило проходит [маршрут по уровням](../../practices/references/lesson-routing.md). Добавляется он так же: где маркера `<!-- my-architect:practices -->` ещё нет, без дубля и без записи в личный файл пользователя.

   ```markdown
   <!-- my-architect:practices -->
   ## Working practices and lessons
   - General working practices (task size, owner questions, verification and acceptance, facts and numbers, architecture): my-architect skill `practices`. The owner's direct words and this file take precedence.
   - A "passed" is a claim. When a mistake costs money, data, access or the main path, describe the check with: the expected result counted from a named version of the rule, the place where the mistake would be seen (a stored record before a screen), conditions and build, a planted fault it must fail on, a control on a known-good case, a second checker. Accept someone else's "passed" only when you see how many of how many, where the expected came from and that the check can fail; otherwise say "in part", "only measured", "not proven" or "not run". Full order: my-architect skill `myarchitect`, references/check-passport.md.
   - A new lesson or rule ("remember", "lesson", "rule"): route it by level before writing — general practice (plugin), personal (the owner's personal instruction file), project (this file and its AGENTS.md/CLAUDE.md twin) or tool. Say where it already lives, or that it is not in the general practices yet and propose adding it; write only after the owner's yes.
   - A rule repeated in two or more projects is proposed for the plugin's general practices. Canonical route: my-architect skill practices, references/lesson-routing.md.
   ```

   Третий блок — «Architecture principles» (договор версии 5): чистая архитектура, SOLID, KISS, DRY, YAGNI и TDD для любого изменения, кто бы его ни делал. Первые два блока — ссылки на правила плагина, а этот блок принадлежит проекту: люди вписывают в таблицу, что каждый принцип значит здесь и какая проверка его держит. Плагин только добавляет его там, где маркера `<!-- my-architect:principles -->` ещё нет, и потом не правит.

   ```markdown
   <!-- my-architect:principles -->
   ## Architecture principles

   These rules hold for every change, whoever makes it: a person or an agent. The table is a start. Make it true for this
   project: write what each principle means here and name the check that guards it.

   | Principle | What it means | Guarded by |
   |---|---|---|
   | **Clean architecture** | The rules of the product do not know where data is stored, how it is shown or who calls them. Dependencies point inward only, so a database, a framework or an outside service can be replaced without touching the rules. | review; better, a test of the allowed imports |
   | **SOLID** | One module has one reason to change. New behavior is new code, not one more branch inside old code. A caller depends on a small contract, not on the whole other part. | review |
   | **KISS** | The simplest thing that solves today's task: a function before a class, a file before a service. The next reader understands it without a guide. | review |
   | **DRY** | One rule lives in one place, and everyone calls it. Two similar lines with different meanings are not a repetition. | review |
   | **YAGNI** | No layer, setting or library "for later". An abstraction appears together with its second real use. | review |
   | **TDD** | First a test that fails, then the smallest code that passes it, then the cleanup. A bug gets a test that reproduces it before the fix. | the test suite in CI |

   - Read the code around your change first and follow its ways.
   - Leave a principle only openly: a short decision record (why, what was decided, what was rejected) in the same change. Never
     weaken a check silently.
   - Do not rewrite old code only to satisfy this table. List what does not fit yet as an exception with its reason; new code
     follows the rules.
   ```

   Недостающие блоки добавляет скрипт, руками их не копируй. Запускай его из корня проекта:

   ```sh
   node "<resolved-plugin-directory>/scripts/workflow-contract.mjs" blocks
   ```

   Он берёт тексты из этого файла и пишет в `AGENTS.md`, а если его нет — в `CLAUDE.md`; если нет обоих, создаёт `AGENTS.md` с блоками и `CLAUDE.md` со строкой `@AGENTS.md`. Всё, что уже есть в файле, остаётся байт в байт, повторный запуск ничего не меняет. В ответе — что добавлено, что оставлено и нужен ли `CLAUDE.md` импорт: это слияние — после «да» владельца.

   **Канон правил проекта — `AGENTS.md` в git (договор версии 4).** Его читают оба агента: Codex — сам, Claude Code — через строку `@AGENTS.md` в `CLAUDE.md` (без неё Claude читает `AGENTS.md`, только когда `CLAUDE.md` нет). В `CLAUDE.md` остаются строка импорта и то, что нужно одному Claude; правила и блоки плагина живут в `AGENTS.md`, поэтому второй копии нет. Держи `AGENTS.md` до 32 КиБ — дальше Codex не читает: длинные справочные материалы — отдельными документами со ссылкой. `AGENTS.md`, исключённый из git, — проблема: на другой машине и у команды правил нет. Если оба файла есть и расходятся, не сливай молча: покажи расхождение, предложи смысловое слияние в `AGENTS.md` и импорт в `CLAUDE.md`, пиши после «да» владельца по процессу проекта. Для проекта только с `CLAUDE.md` предложи такой переход при init; без ответа ничего не переноси.
4. После смысловой сверки и reread сохрани квитанцию с настоящим источником разрешения (`authoritySource`), не выдуманной ссылкой:

```sh
node "<resolved-plugin-directory>/scripts/workflow-contract.mjs" record --project-id '<verified pid>' --authority-source '<accepted owner instruction or canonical decision reference>'
```

Команда не меняет инструкции сама, не проверяет человеческое согласие и не пишет на сервер. Не запускай `record` ради зелёного check до обзора. При read-only запросе только сообщи несовпадение; исправление инструкций и квитанция ждут разрешённой работы. В следующих сессиях current receipt экономит повторное чтение, но не отменяет свежую сверку task/claim/capability и более поздние прямые указания.

## 2. Принятая задача → соразмерная работа → очередь

До реализации найди существующие work, feature и требования по смыслу/источнику. Active эпик, для зафиксированного исхода которого эта работа нужна, уже есть → используй его и соответствующий child; совпадение темы или области само по себе не делает эпик нужным, открытый широкий эпик не принимает всё подряд ([forming-nodes.md](forming-nodes.md) → «Эпик конечен»); микроисправление не требует нового эпика, product feature или набора одинаковых требований. Реальный самостоятельный результат без подходящей работы → создай минимальную разрешённую preset структуру, тестируемую приёмку и связь с затронутой постоянной фичей по Z/product-evolution. Technical scope не требует выдуманной продуктовой возможности. Пробел в старой классификации идёт по adoption, не через обход catalog CAS.

Для **этой принятой работы** проверь живой flow/capabilities. Отсутствует entry у подходящего epic/initiative → агент сам сохраняет и выполняет `enqueue` с точным nodeId и полезным `nextStep`; затем сам получает `claim`, если собирается исполнять этот scope. Не ожидай новой команды пользователя после уже принятого задания. Создание ноды, enqueue и claim — разные серверные операции с собственными квитанциями, а не разные человеческие согласования. Достаточно принятого текущего scope; не ставь в очередь все root/старые done/непринятый backlog и не заявляй за них доступность. Новый запрос вне завершённого эпика оформляется как новый подходящий work, а не переписанная история delivered.

Сначала продолжай фактически свой действующий claim. Чужой claim нельзя присвоить по возрасту, одинаковому общему actor `agent` или внешним признакам коммитов. Для независимого разрешённого leaf внутри занятого эпика используй `get_next_child_work` → `claim_child` с собственным session actor; действуй по фактической capability и конфликтам. Coordinator тоже берёт child claim перед исполнением отдельного child; owning epic не делает его владельцем всех детей. Recommendation не равна claim. Scope текущего запроса важнее общей рекомендации очереди: не выбирай чужую/unrelated работу ради непустой доски.

Если обнаружена разрешённая работа другого агента, которая ещё не отражена на доске, можно зарегистрировать/связать подтверждённый scope при соответствующем поручении, но нельзя создать за внешнего агента claim или выдумать его actor, прогресс, тесты и handoff. Сохрани «исполнитель/состояние не подтверждены» и доступные факты; реальный исполнитель должен сверить и получить свой claim. Не отправляй ему сообщение без прямого разрешения пользователя/host.

Неизвестный/unsupported backend → точное ограничение и сохранённый intent, без legacy обхода, повторного запроса разрешения на уже принятую работу или обещания, что очередь обновлена. Независимые разрешённые шаги продолжаются. Missing delivery policy не блокирует очередь/реализацию, но не разрешает принять policy или объявить delivered.

Ошибка source (`REQUIREMENT_ID_AMBIGUOUS`, недоступные требования/спецификации) не является owner gate. Если точные work ID, hierarchy, разрешённый scope и capability уже проверены, выполни поддерживаемые независимые enqueue/claim/progress; сохрани конкретный сбой источника и незавершённый контекст. Приёмка, зависимая реализация, review/delivery ждут необходимых проверенных данных. Не подменяй failed read пустыми требованиями и не обходи guard для зависимого действия; новый вопрос о постановке на доску не исправляет сломанный источник.

## 3. Видимый прогресс во время работы

Для нового progress нужен app/MCP 1.9.5+ и заново запущенный MCP-процесс: обновление plugin cache не обновляет открытый процесс. Новый клиент объявляет поддержку progress протоколу; старому клиенту сервер не предлагает эту команду. Если в истории уже есть progress, старый клиент получает `EPIC_FLOW_CLIENT_UPGRADE_REQUIRED` до новой записи. Обнови и перезапусти клиент, затем перечитай состояние; прежний неизвестный исход восстанавливай только exact replay. Не обходи отказ ручным заголовком из старого клиента и не называй несовместимость отсутствием разрешения владельца.

После значимого результата, смены следующего шага, блокировки и перед handoff/checkpoint обнови тот же канонический документ/артефакт с проверенными фактами. Если live `capabilities.commands` содержит `update_progress`, текущий holder обновляет `nextStep` своего root либо child claim через `{type:'update_progress',nodeId,claimId,nextStep}` с обычными `operationId`, `expectedRevision`, `actor` и readback по [epic-flow.md](epic-flow.md). Не переименовывай других исполнителей и не выпускай/перехватывай claim ради текста. Неизвестный результат → exact replay, известный CAS conflict → fresh reconciliation.

`nextStep` — точное следующее действие, не проценты из головы и не доказательство acceptance. Review, wait, policy и delivery изменяются только своими разрешёнными командами; update_progress не снимает ожидание и не превращает review в delivered. При неподдержанном action сохрани progress в связанном документе и явно оставь board nextStep несинхронизированным; не имитируй поддержку через handoff/reclaim/bulk. Изменений нет → не создавай heartbeat-события ради активности. Человек должен видеть то, что реально принято, выполняется, проверено и остаётся неизвестным.
