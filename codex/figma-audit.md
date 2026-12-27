# Сверка UniFlow с «Диплом2»

Исходная ревизия `a6fb68d`. Реестр составлен до изменений. В файле 9 страниц, в рабочих секциях 578 прямых дочерних узлов. Названия и размеры взяты из Figma. Модальные окна и варианты с одинаковым названием различаются по ID. Проверка каждого пункта включает все вложенные состояния и переходы, в том числе возврат, ошибки и отмену. Закрывать пункт только после сопоставления рендера с макетом и выполнения сценария в браузере с указанием доказательств. Для справочных материалов отмечать только изучение. Архив исключён из реализации по пометке автора.

Карты кода и сценарии — [вход](audit-auth.md), [студент и староста](audit-student.md), [преподаватель](audit-teacher.md). Отдельно проверять [действия прототипа](figma-transitions.tsv) по исходному и целевому ID.

## [10:7571](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=10-7571) Экраны

### 0. Shape with text [322:4557](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=322-4557)

- [ ] SHAPE_WITH_TEXT 192×76

### 1. UniFlow · Студент · Главная [40000064:9940](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000064-9940)

- [ ] [40000065:10312](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000065-10312) Главная · Студент · V6 · Mobile 402 · 402×874
- [ ] [40000065:10765](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000065-10765) Главная · Студент · V6 · Desktop 1440 · 1440×1000
- [ ] [40000192:68565](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000192-68565) Событие · Описание · 370×560
- [ ] [40000192:68579](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000192-68579) Событие · Сохранено · 370×560
- [ ] [40000237:105813](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000237-105813) 01 · Desktop · Новости и события · 1440×1000
- [ ] [40000237:106025](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000237-106025) 02 · Desktop · Семинар · 1440×1000
- [ ] [40000237:106249](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000237-106249) 03 · Desktop · Библиотека · 1440×1000
- [ ] [40000237:106464](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000237-106464) 01 · Mobile · Новости и события · 402×874
- [ ] [40000237:106627](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000237-106627) 02 · Mobile · Семинар · 402×874
- [ ] [40000237:106784](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000237-106784) 03 · Mobile · Библиотека · 402×874

### 2. UniFlow · Студент · Расписание [40000085:13734](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000085-13734)

- [ ] [40000085:13837](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000085-13837) Расписание · Студент · Mobile 402 · 402×874
- [ ] [40000085:14228](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000085-14228) Расписание · Студент · Desktop 1440 · 1440×1000
- [ ] [40000087:14217](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000087-14217) Расписание · Студент · Mobile · Неделя · 402×948
- [ ] [40000087:14973](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000087-14973) Расписание · Студент · Mobile · Изменение аудитории · 402×874
- [ ] [40000087:15311](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000087-15311) Расписание · Студент · Desktop · День · 1440×1000

### 3. UniFlow · Студент · QR-перекличка [40000101:15748](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000101-15748)

- [ ] [40000101:15749](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000101-15749) QR-перекличка · Mobile · Сканирование · 402×874
- [ ] [40000101:15803](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000101-15803) QR-перекличка · Mobile · На проверке · 402×874
- [ ] [40000101:15860](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000101-15860) QR-перекличка · Mobile · Просрочен код · 402×874
- [ ] [40000101:15917](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000101-15917) QR-перекличка · Mobile · Нет доступа к камере · 402×874
- [ ] [40000101:15974](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000101-15974) QR-перекличка · Desktop · Сканирование · 1440×1000

### 4. UniFlow · Студент · Учёба [40000108:16906](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-16906)

- [ ] [40000108:16907](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-16907) Учёба · Студент · Mobile · Курсы · 402×874
- [ ] [40000108:17076](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-17076) Учёба · Студент · Mobile · Курс · Материалы · 402×874
- [ ] [40000108:17245](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-17245) Учёба · Студент · Mobile · Курс · Задания · 402×874
- [ ] [40000108:17414](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-17414) Учёба · Студент · Mobile · Курс · Объявления · 402×874
- [ ] [40000108:18534](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-18534) Учёба · Студент · Desktop · Курсы · 1440×1000
- [ ] [40000108:18723](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-18723) Учёба · Студент · Desktop · Курс · Материалы · 1440×1000
- [ ] [40000108:18912](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-18912) Учёба · Студент · Desktop · Курс · Задания · 1440×1000
- [ ] [40000108:19101](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000108-19101) Учёба · Студент · Desktop · Курс · Объявления · 1440×1000

### 5. UniFlow · Студент · Задания [40000115:16328](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-16328)

- [ ] [40000115:16329](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-16329) Задания · Студент · Mobile · Обычное задание · 402×874
- [ ] [40000115:16546](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-16546) Задания · Студент · Mobile · Выбор варианта · 402×874
- [ ] [40000115:16749](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-16749) Задания · Студент · Mobile · Модальное окно выбора · 402×874
- [ ] [40000115:16999](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-16999) Задания · Студент · Mobile · Готово к отправке · 402×874
- [ ] [40000115:17250](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-17250) Задания · Студент · Mobile · На проверке · 402×874
- [ ] [40000115:17470](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-17470) Задания · Студент · Mobile · Проверено · 402×874
- [ ] [40000115:17689](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-17689) Задания · Студент · Mobile · На доработку · 402×874
- [ ] [40000115:17911](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-17911) Задания · Студент · Mobile · Срок истёк · 402×874
- [ ] [40000115:18101](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-18101) Задания · Студент · Desktop · Обычное задание · 1440×1000
- [ ] [40000115:18401](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-18401) Задания · Студент · Desktop · Выбор варианта · 1440×1000
- [ ] [40000115:18687](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-18687) Задания · Студент · Desktop · Модальное окно выбора · 1440×1000
- [ ] [40000115:19020](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-19020) Задания · Студент · Desktop · Готово к отправке · 1440×1000
- [ ] [40000115:19354](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-19354) Задания · Студент · Desktop · На проверке · 1440×1000
- [ ] [40000115:19657](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-19657) Задания · Студент · Desktop · Проверено · 1440×1000
- [ ] [40000115:19959](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-19959) Задания · Студент · Desktop · На доработку · 1440×1000
- [ ] [40000115:20264](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000115-20264) Задания · Студент · Desktop · Срок истёк · 1440×1000
- [ ] [40000118:20249](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000118-20249) Задания · Студент · Mobile · Вариант выбран · 402×874
- [ ] [40000118:20462](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000118-20462) Задания · Студент · Desktop · Вариант выбран · 1440×1000
- [ ] [40000118:20737](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000118-20737) Задания · Студент · Mobile · Повторная сдача · 402×874
- [ ] [40000118:20995](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000118-20995) Задания · Студент · Desktop · Повторная сдача · 1440×1000

### 6. UniFlow · Студент · Общий список заданий [40000122:21071](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-21071)

- [ ] [40000122:21072](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-21072) Mobile / Задания / Все · 402×874
- [ ] [40000122:21705](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-21705) Desktop / Задания / Все · 1440×1000
- [ ] [40000122:22402](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-22402) Mobile / Задания / Работы · 402×874
- [ ] [40000122:22820](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-22820) Mobile / Задания / Тесты · 402×874
- [ ] [40000122:23166](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-23166) Mobile / Задания / Тесты · Выбор фильтров · 402×874
- [ ] [40000122:23592](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-23592) Desktop / Задания / Работы · 1440×1000
- [ ] [40000122:24094](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-24094) Desktop / Задания / Тесты · 1440×1000
- [ ] [40000122:24524](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-24524) Desktop / Задания / С фильтрами · 1440×1000
- [ ] [40000124:23882](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000124-23882) Mobile / Задания / Фильтры · 402×874
- [ ] [40000124:24096](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000124-24096) Mobile / Задания / Активный тест · 402×874
- [ ] [40000124:24215](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000124-24215) Desktop / Задания / Активный тест · 1440×1000
- [ ] [40000188:68531](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000188-68531) Активный тест · Помощник недоступен · 370×222

### 7. UniFlow · Тест · Mobile [40000129:24602](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-24602)

- [ ] [40000129:24603](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-24603) Mobile · Условия · 402×874
- [ ] [40000129:24751](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-24751) Mobile · Начало попытки · 402×874
- [ ] [40000129:24931](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-24931) Mobile · Выбор ответа · 402×874
- [ ] [40000129:25026](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25026) Mobile · Вопрос 1 · 402×874
- [ ] [40000129:25122](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25122) Mobile · Вопрос 2 · 402×874
- [ ] [40000129:25237](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25237) Mobile · Вопрос 3 · 402×874
- [ ] [40000129:25344](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25344) Mobile · Вопрос 4 · 402×874
- [ ] [40000129:25476](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25476) Mobile · Вопрос 5 · 402×874
- [ ] [40000129:25586](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25586) Mobile · Вопрос 6 · 402×874
- [ ] [40000129:25696](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25696) Mobile · Вопрос 7 · 402×874
- [ ] [40000129:25803](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25803) Mobile · Вопрос 8 · 402×874
- [ ] [40000129:25913](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-25913) Mobile · Вопрос 9 · 402×874
- [ ] [40000129:26047](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-26047) Mobile · Вопрос 10 · 402×874
- [ ] [40000129:26159](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-26159) Mobile · Все вопросы · 402×874
- [ ] [40000129:26260](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-26260) Mobile · Есть пропущенный вопрос · 402×874
- [ ] [40000129:26410](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-26410) Mobile · Подтверждение отправки · 402×874
- [ ] [40000129:26560](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-26560) Mobile · Результат · 402×874
- [ ] [40000129:26726](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-26726) Mobile · История попыток · 402×874
- [ ] [40000129:26881](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-26881) Mobile · Результат с разбором · 402×874
- [ ] [40000129:27047](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-27047) Mobile · Разбор ответов · 402×874
- [ ] [40000129:27387](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-27387) Mobile · Выход · 402×874
- [ ] [40000129:27557](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-27557) Mobile · Продолжение попытки · 402×874
- [ ] [40000129:27698](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-27698) Mobile · Нет сети · 402×874
- [ ] [40000129:27831](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-27831) Mobile · Синхронизация · 402×874
- [ ] [40000129:27963](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-27963) Mobile · Ошибка сохранения · 402×874
- [ ] [40000129:28112](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-28112) Mobile · Время вышло · 402×874
- [ ] [40000129:28209](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-28209) Mobile · Не все ответы отправлены · 402×874
- [ ] [40000129:28307](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-28307) Mobile · Результат после автоотправки · 402×874
- [ ] [40000129:28473](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-28473) Mobile · Ещё не открыт · 402×874
- [ ] [40000129:28614](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-28614) Mobile · Срок истёк · 402×874
- [ ] [40000129:28755](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-28755) Mobile · Попытки исчерпаны · 402×874
- [ ] [40000129:28904](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-28904) Mobile · Без таймера · 402×874
- [ ] [40000129:29011](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-29011) Mobile · Повторная попытка · 402×874
- [ ] [40000130:32357](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000130-32357) Mobile · История первой попытки · 402×874

### 8. UniFlow · Тест · Desktop [40000129:29191](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-29191)

- [ ] [40000129:29192](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-29192) Desktop · Условия · 1440×1000
- [ ] [40000129:29402](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-29402) Desktop · Начало попытки · 1440×1000
- [ ] [40000129:29644](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-29644) Desktop · Выбор ответа · 1440×1000
- [ ] [40000129:29897](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-29897) Desktop · Вопрос 1 · 1440×1000
- [ ] [40000129:30151](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-30151) Desktop · Вопрос 2 · 1440×1000
- [ ] [40000129:30424](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-30424) Desktop · Вопрос 3 · 1440×1000
- [ ] [40000129:30689](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-30689) Desktop · Вопрос 4 · 1440×1000
- [ ] [40000129:30979](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-30979) Desktop · Вопрос 5 · 1440×1000
- [ ] [40000129:31247](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-31247) Desktop · Вопрос 6 · 1440×1000
- [ ] [40000129:31515](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-31515) Desktop · Вопрос 7 · 1440×1000
- [ ] [40000129:31780](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-31780) Desktop · Вопрос 8 · 1440×1000
- [ ] [40000129:32048](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-32048) Desktop · Вопрос 9 · 1440×1000
- [ ] [40000129:32340](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-32340) Desktop · Вопрос 10 · 1440×1000
- [ ] [40000129:32593](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-32593) Desktop · Все вопросы · 1440×1000
- [ ] [40000129:32796](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-32796) Desktop · Есть пропущенный вопрос · 1440×1000
- [ ] [40000129:33087](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-33087) Desktop · Подтверждение отправки · 1440×1000
- [ ] [40000129:33378](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-33378) Desktop · Результат · 1440×1000
- [ ] [40000129:33606](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-33606) Desktop · История попыток · 1440×1000
- [ ] [40000129:33823](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-33823) Desktop · Результат с разбором · 1440×1000
- [ ] [40000129:34051](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-34051) Desktop · Разбор ответов · 1440×1000
- [ ] [40000129:34453](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-34453) Desktop · Выход · 1440×1000
- [ ] [40000129:34781](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-34781) Desktop · Продолжение попытки · 1440×1000
- [ ] [40000129:34984](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-34984) Desktop · Нет сети · 1440×1000
- [ ] [40000129:35275](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-35275) Desktop · Синхронизация · 1440×1000
- [ ] [40000129:35565](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-35565) Desktop · Ошибка сохранения · 1440×1000
- [ ] [40000129:35872](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-35872) Desktop · Время вышло · 1440×1000
- [ ] [40000129:36031](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-36031) Desktop · Не все ответы отправлены · 1440×1000
- [ ] [40000129:36191](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-36191) Desktop · Результат после автоотправки · 1440×1000
- [ ] [40000129:36419](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-36419) Desktop · Ещё не открыт · 1440×1000
- [ ] [40000129:36622](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-36622) Desktop · Срок истёк · 1440×1000
- [ ] [40000129:36825](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-36825) Desktop · Попытки исчерпаны · 1440×1000
- [ ] [40000129:37036](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-37036) Desktop · Без таймера · 1440×1000
- [ ] [40000129:37301](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000129-37301) Desktop · Повторная попытка · 1440×1000
- [ ] [40000130:32580](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000130-32580) Desktop · История первой попытки · 1440×1000

### 9. UniFlow · Студент · Ещё [40000136:33172](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000136-33172)

- [ ] [40000136:33128](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000136-33128) Mobile · Ещё · 402×874

### 10. UniFlow · Студент · Посещаемость · Mobile [40000141:33683](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-33683)

- [ ] [40000141:34180](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-34180) Mobile · Ожидание переклички · 402×874
- [ ] [40000141:34593](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-34593) Mobile · Без активной переклички · 402×874
- [ ] [40000141:34978](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-34978) Mobile · Отметка на проверке · 402×874
- [ ] [40000141:35422](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-35422) Mobile · Присутствие подтверждено · 402×874
- [ ] [40000141:35855](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-35855) Mobile · Перекличка закрыта · 402×874
- [ ] [40000141:36268](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-36268) Mobile · Фильтры · 402×874
- [ ] [40000141:36725](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-36725) Mobile · Фильтры применены · 402×874
- [ ] [40000141:37023](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-37023) Mobile · Детализация записи · 402×874
- [ ] [40000141:37452](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-37452) Mobile · Нет истории · 402×874
- [ ] [40000141:37729](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-37729) Mobile · Нет результатов · 402×874
- [ ] [40000141:38024](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-38024) Mobile · Ошибка загрузки · 402×874
- [ ] [40000141:38265](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-38265) Mobile · Загрузка · 402×874
- [ ] [40000141:33684](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-33684) Mobile · Перекличка открыта · 402×874

### 11. UniFlow · Студент · Посещаемость · Desktop [40000141:38489](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-38489)

- [ ] [40000141:38490](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-38490) Desktop · Перекличка открыта · 1440×1000
- [ ] [40000141:39089](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-39089) Desktop · Ожидание переклички · 1440×1000
- [ ] [40000141:39628](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-39628) Desktop · Без активной переклички · 1440×1000
- [ ] [40000141:40138](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-40138) Desktop · Отметка на проверке · 1440×1000
- [ ] [40000141:40714](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-40714) Desktop · Присутствие подтверждено · 1440×1000
- [ ] [40000141:41279](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-41279) Desktop · Перекличка закрыта · 1440×1000
- [ ] [40000141:41818](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-41818) Desktop · Фильтры · 1440×1000
- [ ] [40000141:42400](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-42400) Desktop · Фильтры применены · 1440×1000
- [ ] [40000141:42802](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-42802) Desktop · Детализация записи · 1440×1000
- [ ] [40000141:43356](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-43356) Desktop · Нет истории · 1440×1000
- [ ] [40000141:43722](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-43722) Desktop · Нет результатов · 1440×1000
- [ ] [40000141:44105](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-44105) Desktop · Ошибка загрузки · 1440×1000
- [ ] [40000141:44435](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000141-44435) Desktop · Загрузка · 1440×1000

### 12. UniFlow · Студент · Оценки · Mobile [40000155:40306](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000155-40306)

- [ ] [40000156:40219](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-40219) Mobile · Оценки · 3 семестр · 2026/27 · 402×874
- [ ] [40000156:41963](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-41963) Mobile · Результаты · Базы данных · 402×874
- [ ] [40000156:42456](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-42456) Mobile · Результаты · Английский язык · 402×874
- [ ] [40000156:42826](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-42826) Mobile · Результаты · Математика · 402×874
- [ ] [40000156:44837](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-44837) Mobile · Результаты · Алгоритмы · 402×874
- [ ] [40000156:45220](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-45220) Mobile · Результаты · Физика · 402×874
- [ ] [40000156:45533](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-45533) Mobile · Результаты · Программирование · 402×874
- [ ] [40000156:47310](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-47310) Mobile · Выбор семестра · 402×874
- [ ] [40000156:47511](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-47511) Mobile · Оценки · 2 семестр · 2025/26 · 402×874
- [ ] [40000156:47937](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-47937) Mobile · Оценки · 1 семестр · 2025/26 · 402×874
- [ ] [40000156:48363](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-48363) Mobile · Фильтры · Выбор статуса · 402×874
- [ ] [40000156:48493](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-48493) Mobile · Оценки · На проверке · 402×874

### 13. UniFlow · Студент · Оценки · Desktop [40000155:40307](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000155-40307)

- [ ] [40000156:40793](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-40793) Desktop · Оценки · 3 семестр · 2026/27 · 1440×1000
- [ ] [40000156:43201](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-43201) Desktop · Результаты · Базы данных · 1440×1000
- [ ] [40000156:43824](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-43824) Desktop · Результаты · Английский язык · 1440×1000
- [ ] [40000156:44323](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-44323) Desktop · Результаты · Математика · 1440×1000
- [ ] [40000156:45880](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-45880) Desktop · Результаты · Алгоритмы · 1440×1000
- [ ] [40000156:46392](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-46392) Desktop · Результаты · Физика · 1440×1000
- [ ] [40000156:46834](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-46834) Desktop · Результаты · Программирование · 1440×1000
- [ ] [40000156:48812](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-48812) Desktop · Выбор семестра · 1440×1000
- [ ] [40000156:49097](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-49097) Desktop · Оценки · 2 семестр · 2025/26 · 1440×1000
- [ ] [40000156:49714](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-49714) Desktop · Оценки · 1 семестр · 2025/26 · 1440×1000
- [ ] [40000156:50331](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-50331) Desktop · Фильтры · Выбор статуса · 1440×1000
- [ ] [40000156:50634](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000156-50634) Desktop · Оценки · На проверке · 1440×1000

### 14. UniFlow · Студент · Экзамены · Mobile [40000158:47154](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-47154)

- [ ] [40000158:47156](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-47156) Mobile · Экзамены · Сессия · 402×874
- [ ] [40000158:47652](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-47652) Mobile · Экзамен · Базы данных · 402×874
- [ ] [40000158:49334](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-49334) Mobile · Экзамен · Алгоритмы · 402×874
- [ ] [40000158:49796](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-49796) Mobile · Экзамен · Программирование · 402×874
- [ ] [40000158:50250](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-50250) Mobile · Результат экзамена · Английский язык · 402×874
- [ ] [40000158:50399](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-50399) Mobile · Результат экзамена · Математика · 402×874
- [ ] [40000158:50551](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-50551) Mobile · Результат экзамена · Физика · 402×874
- [ ] [40000158:50699](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-50699) Mobile · Пересдача · Физика · 402×874
- [ ] [40000158:51149](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-51149) Mobile · Экзамены · Назначена пересдача · 402×874
- [ ] [40000158:51665](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-51665) Mobile · Тренировочный тест · Условия · 402×874
- [ ] [40000158:51846](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-51846) Mobile · Экзамены · 2 семестр · 2025/26 · 402×874
- [ ] [40000158:52261](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-52261) Mobile · Экзамены · 1 семестр · 2025/26 · 402×874
- [ ] [40000158:52676](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-52676) Mobile · Экзамены · Выбор семестра · 402×874
- [ ] [40000159:53822](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000159-53822) Mobile · Экзамены · Назначена пересдача · Выбор семестра · 402×874
- [ ] [40000159:53977](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000159-53977) Mobile · Экзамены · 2 семестр · 2025/26 · Выбор семестра · 402×874
- [ ] [40000159:54130](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000159-54130) Mobile · Экзамены · 1 семестр · 2025/26 · Выбор семестра · 402×874

### 15. UniFlow · Студент · Экзамены · Desktop [40000158:47155](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-47155)

- [ ] [40000158:48177](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-48177) Desktop · Экзамены · Сессия · 1440×1000
- [ ] [40000158:48759](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-48759) Desktop · Экзамен · Базы данных · 1440×1000
- [ ] [40000158:52848](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-52848) Desktop · Экзамен · Алгоритмы · 1440×1000
- [ ] [40000158:53375](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-53375) Desktop · Экзамен · Программирование · 1440×1000
- [ ] [40000158:53894](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-53894) Desktop · Результат экзамена · Английский язык · 1440×1000
- [ ] [40000158:54109](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-54109) Desktop · Результат экзамена · Математика · 1440×1000
- [ ] [40000158:54327](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-54327) Desktop · Результат экзамена · Физика · 1440×1000
- [ ] [40000158:54541](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-54541) Desktop · Пересдача · Физика · 1440×1000
- [ ] [40000158:55056](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-55056) Desktop · Экзамены · Назначена пересдача · 1440×1000
- [ ] [40000158:55659](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-55659) Desktop · Тренировочный тест · Условия · 1440×1000
- [ ] [40000158:55904](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-55904) Desktop · Экзамены · 2 семестр · 2025/26 · 1440×1000
- [ ] [40000158:56403](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-56403) Desktop · Экзамены · 1 семестр · 2025/26 · 1440×1000
- [ ] [40000158:56902](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-56902) Desktop · Экзамены · Выбор семестра · 1440×1000
- [ ] [40000159:54289](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000159-54289) Desktop · Экзамены · Назначена пересдача · Выбор семестра · 1440×1000
- [ ] [40000159:54558](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000159-54558) Desktop · Экзамены · 2 семестр · 2025/26 · Выбор семестра · 1440×1000
- [ ] [40000159:54822](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000159-54822) Desktop · Экзамены · 1 семестр · 2025/26 · Выбор семестра · 1440×1000

### 16. UniFlow · Студент · Обращения и FAQ · Mobile [40000162:55403](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-55403)

- [ ] [40000162:55405](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-55405) Mobile · Обращения · 402×874
- [ ] [40000162:55847](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-55847) Mobile · Новое обращение · 402×874
- [ ] [40000162:56079](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-56079) Mobile · Новое обращение · Заполнено · 402×874
- [ ] [40000162:56305](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-56305) Mobile · Обращение · Новое · 402×874
- [ ] [40000162:56526](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-56526) Mobile · Обращение · Нужен ваш ответ · 402×874
- [ ] [40000162:56762](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-56762) Mobile · Обращение · В работе · 402×874
- [ ] [40000162:57003](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-57003) Mobile · Обращение · Решено · 402×874
- [ ] [40000162:57226](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-57226) Mobile · Обращение · Закрыто · 402×874
- [ ] [40000162:57427](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-57427) Mobile · Новое обращение · Оценка · 402×874
- [ ] [40000162:57693](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-57693) Mobile · Обращение · Новое · 402×874
- [ ] [40000162:57904](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-57904) Mobile · Обращения · После отправки · 402×874
- [ ] [40000162:58378](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-58378) Mobile · Помощь и FAQ · 402×874
- [ ] [40000162:58868](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-58868) Mobile · FAQ · Учёба и посещаемость · 402×874
- [ ] [40000162:59086](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-59086) Mobile · FAQ · Задания и оценки · 402×874
- [ ] [40000162:59308](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-59308) Mobile · FAQ · Аккаунт и доступ · 402×874
- [ ] [40000162:59489](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-59489) Mobile · FAQ · Техническая помощь · 402×874
- [ ] [40000162:59664](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-59664) Mobile · Ответ · Как отметить посещение занятия? · 402×874
- [ ] [40000162:59856](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-59856) Mobile · Ответ · Что делать, если не согласен с оценкой? · 402×874
- [ ] [40000162:60048](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-60048) Mobile · Ответ · Как привязать другой мессенджер? · 402×874
- [ ] [40000162:60240](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-60240) Mobile · Ответ · Где найти материалы к экзамену? · 402×874
- [ ] [40000162:60432](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-60432) Mobile · Ответ · Что делать, если расписание изменилось? · 402×874
- [ ] [40000162:60624](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-60624) Mobile · Ответ · Не получается открыть файл · 402×874
- [ ] [40000162:68084](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-68084) Mobile · Обращения · Новое отправлено · 402×874
- [ ] [40000162:68365](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-68365) Mobile · Новое обращение · Категория · 402×874
- [ ] [40000162:68474](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-68474) Mobile · Обращение · Ответ отправлен · 402×874
- [ ] [40000162:68557](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-68557) Mobile · Обращение · Ответ заполнен · 402×874
- [ ] [40000162:70295](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-70295) Mobile · FAQ · Результаты поиска · 402×874
- [ ] [40000162:70582](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-70582) Mobile · Оценка · Согласие сохранено · 402×874

### 17. UniFlow · Студент · Обращения и FAQ · Desktop [40000162:55404](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-55404)

- [ ] [40000162:60816](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-60816) Desktop · Обращения · 1440×1000
- [ ] [40000162:61328](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-61328) Desktop · Новое обращение · 1440×1000
- [ ] [40000162:61644](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-61644) Desktop · Новое обращение · Заполнено · 1440×1000
- [ ] [40000162:61954](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-61954) Desktop · Обращение · Новое · 1440×1000
- [ ] [40000162:62249](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-62249) Desktop · Обращение · Нужен ваш ответ · 1440×1000
- [ ] [40000162:62569](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-62569) Desktop · Обращение · В работе · 1440×1000
- [ ] [40000162:62894](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-62894) Desktop · Обращение · Решено · 1440×1000
- [ ] [40000162:63201](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-63201) Desktop · Обращение · Закрыто · 1440×1000
- [ ] [40000162:63486](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-63486) Desktop · Новое обращение · Оценка · 1440×1000
- [ ] [40000162:63836](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-63836) Desktop · Обращение · Новое · 1440×1000
- [ ] [40000162:64131](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-64131) Desktop · Обращения · После отправки · 1440×1000
- [ ] [40000162:64685](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-64685) Desktop · Помощь и FAQ · 1440×1000
- [ ] [40000162:65253](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-65253) Desktop · FAQ · Учёба и посещаемость · 1440×1000
- [ ] [40000162:65553](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-65553) Desktop · FAQ · Задания и оценки · 1440×1000
- [ ] [40000162:65857](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-65857) Desktop · FAQ · Аккаунт и доступ · 1440×1000
- [ ] [40000162:66120](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-66120) Desktop · FAQ · Техническая помощь · 1440×1000
- [ ] [40000162:66377](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-66377) Desktop · Ответ · Как отметить посещение занятия? · 1440×1000
- [ ] [40000162:66651](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-66651) Desktop · Ответ · Что делать, если не согласен с оценкой? · 1440×1000
- [ ] [40000162:66925](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-66925) Desktop · Ответ · Как привязать другой мессенджер? · 1440×1000
- [ ] [40000162:67199](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-67199) Desktop · Ответ · Где найти материалы к экзамену? · 1440×1000
- [ ] [40000162:67473](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-67473) Desktop · Ответ · Что делать, если расписание изменилось? · 1440×1000
- [ ] [40000162:67747](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-67747) Desktop · Ответ · Не получается открыть файл · 1440×1000
- [ ] [40000162:68681](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-68681) Desktop · Обращения · Новое отправлено · 1440×1000
- [ ] [40000162:69051](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-69051) Desktop · Новое обращение · Категория · 1440×1000
- [ ] [40000162:69276](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-69276) Desktop · Обращение · Ответ отправлен · 1440×1000
- [ ] [40000162:69475](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-69475) Desktop · Обращение · Ответ заполнен · 1440×1000
- [ ] [40000162:71008](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-71008) Desktop · FAQ · Результаты поиска · 1440×1000
- [ ] [40000162:71410](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-71410) Desktop · Оценка · Согласие сохранено · 1440×1000

### 18. UniFlow · Студент · Профиль и настройки · Mobile [40000166:63951](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-63951)

- [ ] [40000166:63953](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-63953) Mobile · Профиль · 402×874
- [ ] [40000166:64306](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-64306) Mobile · Настройки · 402×874
- [ ] [40000166:64690](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-64690) Mobile · Подключённые мессенджеры · 402×874
- [ ] [40000166:64973](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-64973) Mobile · Уведомления · 402×874
- [ ] [40000166:65223](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-65223) Mobile · Оформление · 402×874
- [ ] [40000166:65371](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-65371) Mobile · Мессенджер · Telegram · 402×874
- [ ] [40000166:65502](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-65502) Mobile · Мессенджер · MAX · Подключён · 402×874
- [ ] [40000166:65649](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-65649) Mobile · Мессенджер · VK · 402×874
- [ ] [40000166:65797](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-65797) Mobile · Подключённые мессенджеры · VK подключён · 402×874
- [ ] [40000166:66092](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-66092) Mobile · Отключить MAX? · 402×874
- [ ] [40000166:66179](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-66179) Mobile · Подключённые мессенджеры · MAX отключён · 402×874
- [ ] [40000166:66447](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-66447) Mobile · Уведомления · Внешние отключены · 402×874
- [ ] [40000166:66716](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-66716) Mobile · Оформление · Светлая · 402×874
- [ ] [40000166:66880](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-66880) Mobile · Оформление · Тёмная · 402×874
- [ ] [40000166:67044](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-67044) Mobile · Выйти из аккаунта? · 402×874
- [ ] [40000166:67148](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-67148) Mobile · Выход · Завершён · 402×874
- [ ] [40000166:67284](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-67284) Mobile · Мессенджер · MAX · Отключён · 402×874
- [ ] [40000167:69820](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000167-69820) Mobile · Настройки · Светлая тема · 402×874
- [ ] [40000167:70204](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000167-70204) Mobile · Настройки · Тёмная тема · 402×874
- [ ] [40000167:70588](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000167-70588) Mobile · Настройки · Внешние отключены · 402×874

### 19. UniFlow · Студент · Профиль и настройки · Desktop [40000166:63952](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-63952)

- [ ] [40000166:67432](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-67432) Desktop · Профиль · 1440×1000
- [ ] [40000166:67849](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-67849) Desktop · Настройки · 1440×1000
- [ ] [40000166:68314](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-68314) Desktop · Подключённые мессенджеры · 1440×1000
- [ ] [40000166:68678](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-68678) Desktop · Уведомления · 1440×1000
- [ ] [40000166:69009](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-69009) Desktop · Оформление · 1440×1000
- [ ] [40000166:69238](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-69238) Desktop · Мессенджер · Telegram · 1440×1000
- [ ] [40000166:69450](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-69450) Desktop · Мессенджер · MAX · Подключён · 1440×1000
- [ ] [40000166:69678](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-69678) Desktop · Мессенджер · VK · 1440×1000
- [ ] [40000166:69907](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-69907) Desktop · Подключённые мессенджеры · VK подключён · 1440×1000
- [ ] [40000166:70283](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-70283) Desktop · Отключить MAX? · 1440×1000
- [ ] [40000166:70374](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-70374) Desktop · Подключённые мессенджеры · MAX отключён · 1440×1000
- [ ] [40000166:70723](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-70723) Desktop · Уведомления · Внешние отключены · 1440×1000
- [ ] [40000166:71073](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-71073) Desktop · Оформление · Светлая · 1440×1000
- [ ] [40000166:71318](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-71318) Desktop · Оформление · Тёмная · 1440×1000
- [ ] [40000166:71563](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-71563) Desktop · Выйти из аккаунта? · 1440×1000
- [ ] [40000166:71671](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-71671) Desktop · Выход · Завершён · 1440×1000
- [ ] [40000166:71885](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-71885) Desktop · Мессенджер · MAX · Отключён · 1440×1000
- [ ] [40000167:70972](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000167-70972) Desktop · Настройки · Светлая тема · 1440×1000
- [ ] [40000167:71437](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000167-71437) Desktop · Настройки · Тёмная тема · 1440×1000
- [ ] [40000167:71902](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000167-71902) Desktop · Настройки · Внешние отключены · 1440×1000

### 20. UniFlow · Студент · ИИ-помощник · Mobile [40000171:69460](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-69460)

- [ ] [40000171:69683](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-69683) Mobile · Начало · 402×874
- [ ] [40000171:69893](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-69893) Mobile · Ввод · 402×874
- [ ] [40000171:70087](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-70087) Mobile · Ожидание · 402×874
- [ ] [40000171:70182](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-70182) Mobile · Ответ · Ближайшие задания · 402×874
- [ ] [40000171:70297](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-70297) Mobile · Ошибка · 402×874
- [ ] [40000171:70410](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-70410) Mobile · Ответ · Расписание на сегодня · 402×874
- [ ] [40000171:70525](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-70525) Mobile · Ответ · Ближайший экзамен · 402×874

### 21. UniFlow · Студент · ИИ-помощник · Desktop drawer [40000171:69461](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-69461)

- [ ] [40000171:70640](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-70640) Desktop drawer · Начало · 440×1000
- [ ] [40000171:70858](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-70858) Desktop drawer · Ввод · 440×1000
- [ ] [40000171:71076](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-71076) Desktop drawer · Ожидание · 440×1000
- [ ] [40000171:71195](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-71195) Desktop drawer · Ответ · Ближайшие задания · 440×1000
- [ ] [40000171:71334](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-71334) Desktop drawer · Ошибка · 440×1000
- [ ] [40000171:71471](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-71471) Desktop drawer · Ответ · Расписание на сегодня · 440×1000
- [ ] [40000171:71610](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-71610) Desktop drawer · Ответ · Ближайший экзамен · 440×1000

### 22. UniFlow · ИИ-помощник · В контексте страницы [40000171:69462](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-69462)

- [ ] [40000171:71749](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-71749) Desktop · Главная + ИИ-помощник · Начало · 1440×1000
- [ ] [40000171:71823](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-71823) Desktop · Главная + ИИ-помощник · Ответ · 1440×1000

### 23. UniFlow · Студент · Уведомления [40000178:75331](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-75331)

- [ ] [40000178:75333](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-75333) Mobile · Уведомления · Все · 402×874
- [ ] [40000178:75723](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-75723) Mobile · Уведомления · Непрочитанные · 402×874
- [ ] [40000178:75969](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-75969) Mobile · Уведомления · Нет непрочитанных · 402×874
- [ ] [40000178:76735](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-76735) Desktop popover · Уведомления · Все · 480×700
- [ ] [40000178:77158](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-77158) Desktop popover · Уведомления · Непрочитанные · 480×528
- [ ] [40000178:77447](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-77447) Desktop popover · Уведомления · Нет непрочитанных · 480×415
- [ ] [40000182:78048](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000182-78048) Desktop · Главная + уведомления · 1440×1000

### 24. UniFlow · Студент · Глобальный поиск [40000178:75332](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-75332)

- [ ] [40000178:76098](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-76098) Mobile · Поиск · Начало · 402×874
- [ ] [40000178:76390](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-76390) Mobile · Поиск · Результаты · 402×874
- [ ] [40000178:76617](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-76617) Mobile · Поиск · Ничего не найдено · 402×874
- [ ] [40000178:77954](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-77954) Desktop · Поиск в хедере · Результаты · 1440×1000
- [ ] [40000178:78224](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78224) Desktop · Поиск в хедере · Ничего не найдено · 1440×1000

### 25. UniFlow · Студент · Авторизация и привязка ВятГУ [40000178:78385](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78385)

- [ ] [40000178:78386](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78386) Mobile · Авторизация · Запуск через мессенджер · 402×874
- [ ] [40000178:78480](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78480) Mobile · Авторизация · Первичная привязка · 402×874
- [ ] [40000178:78592](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78592) Mobile · Авторизация · Неверный или истёкший код · 402×874
- [ ] [40000178:78733](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78733) Mobile · Авторизация · Нет активной группы · 402×874
- [ ] [40000178:78840](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78840) Mobile · Авторизация · Успешная привязка · 402×874
- [ ] [40000178:78933](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-78933) Desktop · Авторизация · Запуск через мессенджер · 1440×1000
- [ ] [40000178:79060](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-79060) Desktop · Авторизация · Первичная привязка · 1440×1000
- [ ] [40000178:79205](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-79205) Desktop · Авторизация · Неверный или истёкший код · 1440×1000
- [ ] [40000178:79379](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-79379) Desktop · Авторизация · Нет активной группы · 1440×1000
- [ ] [40000178:79519](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-79519) Desktop · Авторизация · Успешная привязка · 1440×1000

### 26. 01 · UniFlow · Все компоненты [40000187:78290](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000187-78290)

- [ ] [12:7717](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=12-7717) UI-KIt · 3720×3281
- [ ] [40000019:4640](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000019-4640) Navigation · UniFlow · 4700×3500
- [ ] [40000045:7022](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000045-7022) UniFlow · Button sizes · S / M / L · 1110×430
- [ ] [40000151:42407](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000151-42407) UniFlow · Общие компоненты фильтров · 2040×490
- [ ] [40000028:5349](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000028-5349) UniFlow · Учебные компоненты · 1200×380
- [ ] [40000032:5940](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000032-5940) UniFlow · Компоненты главной V2 · 1200×1020
- [ ] [40000039:6564](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000039-6564) UniFlow · Компоненты главной V3 · 1600×350
- [ ] [40000059:7928](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000059-7928) UniFlow · Компоненты главной V5 · 2560×820
- [ ] [40000064:9941](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000064-9941) UniFlow · V6 · Компоненты и маскот · 2870×1320
- [ ] [40000072:12464](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000072-12464) UniFlow · Визуальные ресурсы · 1910×1100
- [ ] [40000085:13735](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000085-13735) UniFlow · Компоненты расписания · 2450×1828
- [ ] [40000107:16126](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000107-16126) UniFlow · Компоненты учёбы · 2900×1320
- [ ] [40000113:15953](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000113-15953) UniFlow · Компоненты заданий · 5600×2900
- [ ] [40000122:20896](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000122-20896) UniFlow · Компоненты · Список заданий · 2240×840
- [ ] [40000128:24585](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000128-24585) UniFlow · Тестирование · Компоненты · 2520×1130
- [ ] [40000140:33327](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000140-33327) UniFlow · Компоненты посещаемости · 2980×1720
- [ ] [40000155:40049](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000155-40049) UniFlow · Оценки · Компоненты · 2200×420
- [ ] [40000158:47140](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000158-47140) UniFlow · Экзамены · Компоненты · 1540×460
- [ ] [40000162:68021](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000162-68021) Support / Категории обращения · 350×290
- [ ] [40000166:63943](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000166-63943) UniFlow · Профиль и настройки · Компоненты · 1100×420
- [ ] [40000171:69459](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000171-69459) UniFlow · ИИ-помощник · Компоненты · 2200×700
- [ ] [40000178:75296](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000178-75296) UniFlow · Уведомления, поиск, авторизация · Компоненты · 2600×520
- [ ] [40000187:79137](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000187-79137) Графика · Учёба и уведомления · 2200×540

### 27. Архив · Не передавать в разработку [40000187:78291](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000187-78291)

- [ ] [45:1499](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=45-1499) Экраны · 9730×2659
- [ ] [40000028:5348](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000028-5348) UniFlow · Студент · Главная · 2400×1800
- [ ] [40000032:5939](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000032-5939) UniFlow · Главная студента · V2 · 2400×1600
- [ ] [40000039:6563](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000039-6563) UniFlow · Студент · Главная V3 · 2420×2000
- [ ] [40000173:72296](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000173-72296) UniFlow · ИИ-помощник · Mobile 360 · 3050×1950
- [ ] [40000173:72297](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000173-72297) UniFlow · ИИ-помощник · Drawer 1280 · 3260×2250
- [ ] [40000173:72298](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000173-72298) UniFlow · ИИ-помощник · Mobile Dark · 3050×2100
- [ ] [40000173:72299](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000173-72299) UniFlow · ИИ-помощник · Drawer Dark · 3260×2500
- [ ] [40000065:10720](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000065-10720) Главная · V6 · Mobile · полный контент · 402×1808
- [ ] [40000065:11206](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000065-11206) Главная · Студент · V6 · Mobile 360 · 360×800
- [ ] [40000065:11566](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000065-11566) Главная · Студент · V6 · Dark 402 · 402×874
- [ ] [40000066:11757](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000066-11757) Главная · Студент · V6 · Desktop 1280 · 1280×900
- [ ] [40000066:11959](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000066-11959) Главная · Студент · V6 · Desktop Dark 1440 · 1440×1000

### 28. 00 · Студент · Передача в разработку [40000190:68542](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000190-68542)

- [ ] [40000190:68543](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000190-68543) 01   Студент · WebView · 520×626
- [ ] [40000190:68551](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000190-68551) 02   Расписание и отметка · 520×626
- [ ] [40000190:68559](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000190-68559) 03   Курс и сдача · 520×578
- [ ] [40000190:68567](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000190-68567) 04   Тест · Правила для сверки · 520×626
- [ ] [40000190:68575](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000190-68575) 05   Сервисы и приёмка · 520×626
- [ ] [40000190:68583](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000190-68583) 06   Карта проекта · 520×1114

### 29. UniFlow · Преподаватель · Главная [40000207:68554](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000207-68554)

- [ ] [40000207:68555](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000207-68555) Главная · Преподаватель · Desktop 1440 · 1440×1000
- [ ] [40000207:69343](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000207-69343) Главная · Преподаватель · Mobile 402 · 402×874
- [ ] [40000231:91587](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000231-91587) Desktop · Объявления и события · 1440×1000
- [ ] [40000231:92016](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000231-92016) Mobile · Объявления и события · 402×874
- [ ] [40000231:92456](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000231-92456) Desktop · Семинар · 1440×1000
- [ ] [40000231:92883](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000231-92883) Mobile · Семинар · 402×874
- [ ] [40000231:93182](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000231-93182) Desktop · Библиотека · 1440×1000
- [ ] [40000231:93609](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000231-93609) Mobile · Библиотека · 402×874

### 30. UniFlow · Преподаватель · Расписание [40000209:69513](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000209-69513)

- [ ] [40000209:69514](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000209-69514) Расписание · Mobile · День · 402×874
- [ ] [40000209:69849](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000209-69849) Расписание · Desktop · Неделя · 1440×1000
- [ ] [40000209:70364](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000209-70364) Расписание · Mobile · Неделя · 402×874
- [ ] [40000209:70955](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000209-70955) Расписание · Desktop · День · 1440×1000
- [ ] [40000209:71747](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000209-71747) Расписание · Mobile · Изменение аудитории · 402×874
- [ ] [40000209:71810](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000209-71810) Расписание · Desktop · Изменение аудитории · 1440×1000

### 31. UniFlow · Преподаватель · Посещаемость и QR [40000212:71493](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000212-71493)

- [ ] [40000212:71494](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000212-71494) Desktop · QR открыт · 1440×1000
- [ ] [40000212:72214](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000212-72214) Mobile · QR открыт · 402×874
- [ ] [40000213:72183](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-72183) Desktop · Присутствие подтверждено · 1440×1000
- [ ] [40000213:72425](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-72425) Desktop · Итоги занятия · 1440×1000
- [ ] [40000213:72662](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-72662) Desktop · Отсутствие подтверждено · 1440×1000
- [ ] [40000213:72904](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-72904) Desktop · Итоги · 2 отсутствуют · 1440×1000
- [ ] [40000213:73141](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-73141) Desktop · Отметка исправлена · 1440×1000
- [ ] [40000213:73400](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-73400) Desktop · Журнал посещаемости · 1440×1000
- [ ] [40000213:73785](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-73785) Desktop · Исправление отметки · 1440×1000
- [ ] [40000213:74043](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-74043) Desktop · Журнал после исправления · 1440×1000
- [ ] [40000213:74294](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-74294) Desktop · Журнал · 2 отсутствуют · 1440×1000
- [ ] [40000213:74545](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-74545) Mobile · Присутствие подтверждено · 402×874
- [ ] [40000213:74635](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-74635) Mobile · Итоги занятия · 402×874
- [ ] [40000213:74720](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-74720) Mobile · Отсутствие подтверждено · 402×874
- [ ] [40000213:74810](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-74810) Mobile · Итоги · 2 отсутствуют · 402×874
- [ ] [40000213:74895](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-74895) Mobile · Отметка исправлена · 402×874
- [ ] [40000213:75002](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-75002) Mobile · Журнал посещаемости · 402×874
- [ ] [40000213:75235](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-75235) Mobile · Исправление отметки · 402×874
- [ ] [40000213:75341](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-75341) Mobile · Журнал после исправления · 402×874
- [ ] [40000213:75440](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-75440) Mobile · Журнал · 2 отсутствуют · 402×874
- [ ] [40000213:78408](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-78408) Desktop · Исправление · 23 из 24 · 1440×1000
- [ ] [40000213:78643](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-78643) Desktop · Исправление · 2 отсутствуют · 1440×1000
- [ ] [40000213:78669](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-78669) Desktop · Журнал · исправлено 23 из 24 · 1440×1000
- [ ] [40000213:78691](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-78691) Desktop · Завершение · 23 из 24 · 1440×1000
- [ ] [40000213:78786](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-78786) Desktop · Завершение · 22 из 24 · 1440×1000
- [ ] [40000213:78881](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-78881) Desktop · Проверка перед закрытием · 1440×1000
- [ ] [40000213:78969](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-78969) Mobile · Исправление · 23 из 24 · 402×874
- [ ] [40000213:79052](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-79052) Mobile · Исправление · 2 отсутствуют · 402×874
- [ ] [40000213:79068](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-79068) Mobile · Журнал · исправлено 23 из 24 · 402×874
- [ ] [40000213:79087](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-79087) Mobile · Завершение · 23 из 24 · 402×874
- [ ] [40000213:79179](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-79179) Mobile · Завершение · 22 из 24 · 402×874
- [ ] [40000213:79271](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-79271) Mobile · Проверка перед закрытием · 402×874
- [ ] [40000213:79356](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000213-79356) Mobile · Ещё · 402×874

### 32. UniFlow · Преподаватель · Курсы и группы [40000215:81148](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000215-81148)

- [ ] [40000216:81148](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-81148) 01 · Desktop · Курсы и группы · 1440×1000
- [ ] [40000216:81523](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-81523) 01 · Mobile · Курсы и группы · 402×874
- [ ] [40000216:81871](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-81871) 09 · Desktop · Назначенные тесты · 1440×1000
- [ ] [40000216:82366](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-82366) 09 · Mobile · Назначенные тесты · 402×874
- [ ] [40000216:82832](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-82832) 02 · Desktop · Материалы · 1440×1000
- [ ] [40000216:83222](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-83222) 02 · Mobile · Материалы · 402×874
- [ ] [40000216:83583](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-83583) 05 · Desktop · Назначенные задания · 1440×1000
- [ ] [40000216:84001](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-84001) 05 · Mobile · Назначенные задания · 402×874
- [ ] [40000216:84390](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-84390) 13 · Desktop · Группы · 1440×1000
- [ ] [40000216:84957](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-84957) 13 · Mobile · Группы · 402×874
- [ ] [40000216:85495](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-85495) 14 · Desktop · Состав группы · 1440×1000
- [ ] [40000216:85825](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000216-85825) 14 · Mobile · Состав группы · 402×874
- [ ] [40000217:86153](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-86153) 06 · Desktop · Выбор задания из базы · 1440×1000
- [ ] [40000217:86541](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-86541) 06 · Mobile · Выбор задания из базы · 402×874
- [ ] [40000217:86896](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-86896) 10 · Desktop · Выбор теста из базы · 1440×1000
- [ ] [40000217:87292](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-87292) 10 · Mobile · Выбор теста из базы · 402×874
- [ ] [40000217:87655](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-87655) 08 · Desktop · Назначенное задание · 1440×1000
- [ ] [40000217:87951](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-87951) 08 · Mobile · Назначенное задание · 402×874
- [ ] [40000217:88215](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-88215) 12 · Desktop · Назначенный тест · 1440×1000
- [ ] [40000217:88494](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-88494) 12 · Mobile · Назначенный тест · 402×874
- [ ] [40000217:88741](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-88741) 07 · Desktop · Условия задания · 1440×1000
- [ ] [40000217:89147](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-89147) 07 · Mobile · Условия задания · 402×874
- [ ] [40000217:89521](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-89521) 11 · Desktop · Условия теста · 1440×1000
- [ ] [40000217:89944](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-89944) 11 · Mobile · Условия теста · 402×874
- [ ] [40000217:92051](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-92051) 04 · Desktop · Просмотр материала · 1440×1000
- [ ] [40000217:92339](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-92339) 04 · Mobile · Просмотр материала · 402×874
- [ ] [40000217:93864](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-93864) 03 · Desktop · Новый материал · 1440×1000
- [ ] [40000217:94207](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000217-94207) 03 · Mobile · Новый материал · 402×874
- [ ] [40000223:98776](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000223-98776) Desktop · Выбор курса · Задание · 440×218
- [ ] [40000223:98816](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000223-98816) Desktop · Выбор курса · Тест · 440×218
- [ ] [40000223:98962](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000223-98962) Mobile · Выбор курса · Задание · 370×218
- [ ] [40000223:99002](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000223-99002) Mobile · Выбор курса · Тест · 370×218
- [ ] [40000230:89801](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-89801) 15 · Desktop · Экзамены · 1440×1000
- [ ] [40000230:89970](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-89970) 15 · Mobile · Экзамены · 402×874
- [ ] [40000230:90034](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90034) 16 · Desktop · Вопросы к экзамену · 1440×1000
- [ ] [40000230:90172](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90172) 16 · Mobile · Вопросы к экзамену · 402×874
- [ ] [40000230:90199](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90199) 17 · Desktop · Материалы к экзамену · 1440×1000
- [ ] [40000230:90337](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90337) 17 · Mobile · Материалы к экзамену · 402×874
- [ ] [40000230:90364](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90364) 18 · Desktop · Тренировочный тест · 1440×1000
- [ ] [40000230:90496](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90496) 18 · Mobile · Тренировочный тест · 402×874
- [ ] [40000230:90535](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90535) 19 · Desktop · Подготовка к экзамену · 1440×1000
- [ ] [40000230:90673](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90673) 19 · Mobile · Подготовка к экзамену · 402×874
- [ ] [40000230:90700](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90700) 20 · Desktop · Подготовка опубликована · 1440×1000
- [ ] [40000230:90869](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-90869) 20 · Mobile · Подготовка опубликована · 402×874
- [ ] [40000230:94395](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-94395) 21 · Desktop · Опубликованная подборка · 1440×1000
- [ ] [40000230:94624](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000230-94624) 21 · Mobile · Опубликованная подборка · 402×874

### 33. UniFlow · Преподаватель · Проверка работ [40000225:84918](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-84918)

- [ ] [40000225:84919](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-84919) 01 · Desktop · Проверка работ · 1440×1000
- [ ] [40000225:85212](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-85212) 01 · Mobile · Проверка работ · 402×874
- [ ] [40000225:85538](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-85538) 02 · Desktop · Работа студента · 1440×1000
- [ ] [40000225:85803](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-85803) 02 · Mobile · Работа студента · 402×874
- [ ] [40000225:86082](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-86082) 03 · Desktop · Оценивание · 1440×1000
- [ ] [40000225:86347](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-86347) 03 · Mobile · Оценивание · 402×874
- [ ] [40000225:86574](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-86574) 04 · Desktop · Возврат на доработку · 1440×1000
- [ ] [40000225:86862](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-86862) 04 · Mobile · Возврат на доработку · 402×874
- [ ] [40000225:87112](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-87112) 05 · Desktop · Работа проверена · 1440×1000
- [ ] [40000225:87345](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-87345) 05 · Mobile · Работа проверена · 402×874
- [ ] [40000225:87592](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-87592) 06 · Desktop · Работа возвращена · 1440×1000
- [ ] [40000225:87821](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000225-87821) 06 · Mobile · Работа возвращена · 402×874
- [ ] [40000226:86725](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000226-86725) 07 · Desktop · Очередь пуста · 1440×1000
- [ ] [40000226:86966](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000226-86966) 07 · Mobile · Очередь пуста · 402×874
- [ ] [40000228:86860](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-86860) 08 · Desktop · На доработке · 1440×1000
- [ ] [40000228:86882](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-86882) 08 · Mobile · На доработке · 402×874
- [ ] [40000228:86904](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-86904) 09 · Desktop · Проверено · 1440×1000
- [ ] [40000228:86926](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-86926) 09 · Mobile · Проверено · 402×874
- [ ] [40000228:86948](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-86948) 10 · Desktop · На доработке · Пусто · 1440×1000
- [ ] [40000228:86966](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-86966) 10 · Mobile · На доработке · Пусто · 402×874
- [ ] [40000228:86984](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-86984) 11 · Desktop · Проверено · Пусто · 1440×1000
- [ ] [40000228:87002](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000228-87002) 11 · Mobile · Проверено · Пусто · 402×874

### 34. UniFlow · Преподаватель · Журнал [40000229:88596](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-88596)

- [ ] [40000229:88597](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-88597) 01 · Desktop · Успеваемость · 1440×1000
- [ ] [40000229:88927](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-88927) 01 · Mobile · Успеваемость · 402×874
- [ ] [40000229:89167](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-89167) 02 · Desktop · Анна Иванова · 1440×1000
- [ ] [40000229:89331](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-89331) 02 · Mobile · Анна Иванова · 402×874
- [ ] [40000229:89534](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-89534) 03 · Desktop · Попытки теста · 1440×1000
- [ ] [40000229:89698](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-89698) 03 · Mobile · Попытки теста · 402×874
- [ ] [40000229:89901](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-89901) 04 · Desktop · Оценённая работа · 1440×1000
- [ ] [40000229:90067](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000229-90067) 04 · Mobile · Оценённая работа · 402×874

### 35. UniFlow · Преподаватель / A · Управление курсом [40000236:91928](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-91928)

- [ ] [40000236:91929](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-91929) A0 · Desktop · Выбор получателей · 1440×1000
- [ ] [40000236:92051](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92051) A0 · Mobile · Выбор получателей · 402×874
- [ ] [40000236:92084](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92084) A1 · Desktop · Редактирование материала · 1440×1000
- [ ] [40000236:92206](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92206) A1 · Mobile · Редактирование материала · 402×874
- [ ] [40000236:92239](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92239) A2 · Desktop · Удаление материала · 1440×1000
- [ ] [40000236:92361](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92361) A2 · Mobile · Удаление материала · 402×874
- [ ] [40000236:92394](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92394) A3 · Desktop · Копирование · 1440×1000
- [ ] [40000236:92516](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92516) A3 · Mobile · Копирование · 402×874
- [ ] [40000236:92549](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92549) A4 · Desktop · Новое задание · 1440×1000
- [ ] [40000236:92671](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92671) A4 · Mobile · Новое задание · 402×874
- [ ] [40000236:92704](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92704) A5 · Desktop · Изменение задания · 1440×1000
- [ ] [40000236:92826](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92826) A5 · Mobile · Изменение задания · 402×874
- [ ] [40000236:92859](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92859) A6 · Desktop · Новый тест · 1440×1000
- [ ] [40000236:92981](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-92981) A6 · Mobile · Новый тест · 402×874
- [ ] [40000236:93014](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93014) A7 · Desktop · Редактор теста · 1440×1000
- [ ] [40000236:93136](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93136) A7 · Mobile · Редактор теста · 402×874
- [ ] [40000236:93169](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93169) A8 · Desktop · Сдачи · Практическая № 5 · 1440×1000
- [ ] [40000236:93291](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93291) A8 · Mobile · Сдачи · Практическая № 5 · 402×874
- [ ] [40000236:93324](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93324) A9 · Desktop · Сдачи · Лабораторная № 4 · 1440×1000
- [ ] [40000236:93446](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93446) A9 · Mobile · Сдачи · Лабораторная № 4 · 402×874
- [ ] [40000236:93479](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93479) A10 · Desktop · Управление доступом · 1440×1000
- [ ] [40000236:93601](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93601) A10 · Mobile · Управление доступом · 402×874
- [ ] [40000236:93634](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93634) A11 · Desktop · Тип вопроса · 1440×1000
- [ ] [40000236:93756](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-93756) A11 · Mobile · Тип вопроса · 402×874

### 36. UniFlow · Преподаватель / B · Проверка и журнал [40000236:94377](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94377)

- [ ] [40000236:94378](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94378) B0 · Desktop · Фильтры проверки · 1440×1000
- [ ] [40000236:94500](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94500) B0 · Mobile · Фильтры проверки · 402×874
- [ ] [40000236:94533](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94533) B1 · Desktop · Возврат без переноса · 1440×1000
- [ ] [40000236:94655](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94655) B1 · Mobile · Возврат без переноса · 402×874
- [ ] [40000236:94688](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94688) B2 · Desktop · Повторная сдача · 1440×1000
- [ ] [40000236:94810](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94810) B2 · Mobile · Повторная сдача · 402×874
- [ ] [40000236:94843](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94843) B3 · Desktop · Оценка зачётом · 1440×1000
- [ ] [40000236:94965](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94965) B3 · Mobile · Оценка зачётом · 402×874
- [ ] [40000236:94998](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-94998) B4 · Desktop · Результат проверки · 1440×1000
- [ ] [40000236:95120](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95120) B4 · Mobile · Результат проверки · 402×874
- [ ] [40000236:95153](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95153) B5 · Desktop · Период и группа · 1440×1000
- [ ] [40000236:95275](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95275) B5 · Mobile · Период и группа · 402×874
- [ ] [40000236:95308](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95308) B6 · Desktop · Предыдущий семестр · 1440×1000
- [ ] [40000236:95430](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95430) B6 · Mobile · Предыдущий семестр · 402×874
- [ ] [40000236:95463](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95463) B7 · Desktop · Задолженности · 1440×1000
- [ ] [40000236:95585](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95585) B7 · Mobile · Задолженности · 402×874
- [ ] [40000236:95618](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95618) B8 · Desktop · Правила оценивания · 1440×1000
- [ ] [40000236:95740](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95740) B8 · Mobile · Правила оценивания · 402×874
- [ ] [40000236:95773](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95773) B9 · Desktop · Тесты группы · 1440×1000
- [ ] [40000236:95895](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95895) B9 · Mobile · Тесты группы · 402×874
- [ ] [40000236:95928](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-95928) B10 · Desktop · Статусы журнала · 1440×1000
- [ ] [40000236:96050](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-96050) B10 · Mobile · Статусы журнала · 402×874
- [ ] [40000236:96083](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-96083) B11 · Desktop · Условия зачёта · 1440×1000
- [ ] [40000236:96205](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-96205) B11 · Mobile · Условия зачёта · 402×874

### 37. UniFlow · Преподаватель / C · Занятия и отметки [40000236:96826](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-96826)

- [ ] [40000236:96827](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-96827) C0 · Desktop · Занятие · 1440×1000
- [ ] [40000236:96949](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-96949) C0 · Mobile · Занятие · 402×874
- [ ] [40000236:96982](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-96982) C1 · Desktop · Прошедшее занятие · 1440×1000
- [ ] [40000236:97104](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97104) C1 · Mobile · Прошедшее занятие · 402×874
- [ ] [40000236:97137](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97137) C2 · Desktop · Отметка вручную · 1440×1000
- [ ] [40000236:97259](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97259) C2 · Mobile · Отметка вручную · 402×874
- [ ] [40000236:97292](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97292) C3 · Desktop · Отметка сохранена · 1440×1000
- [ ] [40000236:97414](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97414) C3 · Mobile · Отметка сохранена · 402×874
- [ ] [40000236:97447](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97447) C4 · Desktop · История выгрузок · 1440×1000
- [ ] [40000236:97569](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97569) C4 · Mobile · История выгрузок · 402×874
- [ ] [40000236:97602](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97602) C5 · Desktop · QR недоступен · 1440×1000
- [ ] [40000236:97724](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97724) C5 · Mobile · QR недоступен · 402×874
- [ ] [40000236:97757](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97757) C6 · Desktop · Между занятиями · 1440×1000
- [ ] [40000236:97825](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97825) C6 · Mobile · Между занятиями · 402×874
- [ ] [40000236:97883](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-97883) C7 · Desktop · Расписание занятий · 1440×1000
- [ ] [40000236:98005](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-98005) C7 · Mobile · Расписание занятий · 402×874
- [ ] [40000236:137870](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-137870) C8 · Desktop · Перекличка вручную · 1440×1000
- [ ] [40000236:137917](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-137917) C9 · Desktop · Итоги ручной отметки · 1440×1000
- [ ] [40000236:138376](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-138376) C8 · Mobile · Перекличка вручную · 402×874
- [ ] [40000236:138420](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-138420) C9 · Mobile · Итоги ручной отметки · 402×874
- [ ] [40000236:139460](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-139460) C10 · Desktop · Студент без отметки · 1440×1000
- [ ] [40000236:139718](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-139718) C10 · Mobile · Студент без отметки · 402×874

### 38. UniFlow · Преподаватель / D · Личный кабинет и поддержка [40000236:99320](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99320)

- [ ] [40000236:99321](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99321) D0 · Desktop · Мой профиль · 1440×1000
- [ ] [40000236:99443](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99443) D0 · Mobile · Мой профиль · 402×874
- [ ] [40000236:99476](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99476) D1 · Desktop · Уведомления · 1440×1000
- [ ] [40000236:99598](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99598) D1 · Mobile · Уведомления · 402×874
- [ ] [40000236:99631](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99631) D2 · Desktop · Поиск по UniFlow · 1440×1000
- [ ] [40000236:99753](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99753) D2 · Mobile · Поиск по UniFlow · 402×874
- [ ] [40000236:99786](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99786) D3 · Desktop · ИИ-помощник · 1440×1000
- [ ] [40000236:99908](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99908) D3 · Mobile · ИИ-помощник · 402×874
- [ ] [40000236:99941](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-99941) D4 · Desktop · Настройки · 1440×1000
- [ ] [40000236:100063](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100063) D4 · Mobile · Настройки · 402×874
- [ ] [40000236:100096](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100096) D5 · Desktop · Обращения · 1440×1000
- [ ] [40000236:100218](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100218) D5 · Mobile · Обращения · 402×874
- [ ] [40000236:100251](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100251) D6 · Desktop · Новое обращение · 1440×1000
- [ ] [40000236:100373](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100373) D6 · Mobile · Новое обращение · 402×874
- [ ] [40000236:100406](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100406) D7 · Desktop · Ответ службы · 1440×1000
- [ ] [40000236:100528](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100528) D7 · Mobile · Ответ службы · 402×874
- [ ] [40000236:100561](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100561) D8 · Desktop · Помощь и FAQ · 1440×1000
- [ ] [40000236:100683](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100683) D8 · Mobile · Помощь и FAQ · 402×874
- [ ] [40000236:100716](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100716) D9 · Desktop · Уведомления и каналы · 1440×1000
- [ ] [40000236:100838](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100838) D9 · Mobile · Уведомления и каналы · 402×874
- [ ] [40000236:100871](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100871) D10 · Desktop · Работа с журналом · 1440×1000
- [ ] [40000236:100993](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-100993) D10 · Mobile · Работа с журналом · 402×874
- [ ] [40000236:101026](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-101026) D11 · Desktop · Предпросмотр обращения · 1440×1000
- [ ] [40000236:101148](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-101148) D11 · Mobile · Предпросмотр обращения · 402×874

### 39. UniFlow · Преподаватель / E · Общие состояния [40000236:101769](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-101769)

- [ ] [40000236:101770](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-101770) E0 · Desktop · Загрузка · 1440×1000
- [ ] [40000236:101892](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-101892) E0 · Mobile · Загрузка · 402×874
- [ ] [40000236:101925](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-101925) E1 · Desktop · Ошибка загрузки · 1440×1000
- [ ] [40000236:102047](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102047) E1 · Mobile · Ошибка загрузки · 402×874
- [ ] [40000236:102080](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102080) E2 · Desktop · Нет подключения · 1440×1000
- [ ] [40000236:102202](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102202) E2 · Mobile · Нет подключения · 402×874
- [ ] [40000236:102235](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102235) E3 · Desktop · Нет данных · 1440×1000
- [ ] [40000236:102357](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102357) E3 · Mobile · Нет данных · 402×874
- [ ] [40000236:102390](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102390) E4 · Desktop · Ничего не найдено · 1440×1000
- [ ] [40000236:102512](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102512) E4 · Mobile · Ничего не найдено · 402×874
- [ ] [40000236:102545](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102545) E5 · Desktop · Изменения сохранены · 1440×1000
- [ ] [40000236:102667](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102667) E5 · Mobile · Изменения сохранены · 402×874
- [ ] [40000236:102700](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102700) E6 · Desktop · Ошибка сохранения · 1440×1000
- [ ] [40000236:102822](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102822) E6 · Mobile · Ошибка сохранения · 402×874
- [ ] [40000236:102855](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102855) E7 · Desktop · Файл удалён · 1440×1000
- [ ] [40000236:102977](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-102977) E7 · Mobile · Файл удалён · 402×874

### 40. UniFlow · Преподаватель / F · Карта прототипа [40000236:140981](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-140981)

- [ ] [40000236:140982](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-140982) F0 · Desktop · Карта прототипа · 1440×1000
- [ ] [40000236:141104](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000236-141104) F0 · Mobile · Карта прототипа · 402×874

### 41. UniFlow • Хакатон • Презентация [40000240:105829](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000240-105829)

- [ ] [40000240:105830](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000240-105830) 01 · UniFlow · 1600×900
- [ ] [40000240:105836](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000240-105836) 02 · Что объединяет UniFlow · 1600×900
- [ ] [40000249:105867](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000249-105867) 03 · Два кабинета · 1600×900
- [ ] [40000240:105848](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000240-105848) 04 · Учебный день · 1600×900
- [ ] [40000240:105854](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000240-105854) 05 · Задания и тесты · 1600×900
- [ ] [40000240:105860](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000240-105860) 06 · Курсы и группы · 1600×900
- [ ] [40000240:105866](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000240-105866) 07 · Посещаемость · 1600×900
- [ ] [40000243:105887](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000243-105887) 08 · Проверка работ · 1600×900
- [ ] [40000243:105895](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000243-105895) 09 · Поиск документов · 1600×900
- [ ] [40000243:105902](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000243-105902) 10 · Краткий конспект · 1600×900
- [ ] [40000243:105909](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000243-105909) 11 · Сессия и поддержка · 1600×900
- [ ] [40000243:105917](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000243-105917) 12 · Темы и уведомления · 1600×900
- [ ] [40000249:105887](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000249-105887) 13 · Редизайн и UI-кит · 1600×900
- [ ] [40000243:105926](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000243-105926) 14 · Единый контур ВятГУ · 1600×900

## [40000259:105829](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-105829) UniFlow · Инфраструктура и University AI

- [ ] [40000259:105830](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-105830) 01 · UniFlow (FRAME, справочно)
- [ ] [40000259:105944](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-105944) 02 · Один учебный день — три сервиса (FRAME, справочно)
- [ ] [40000259:105957](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-105957) 03 · Три сервиса в одном интерфейсе (FRAME, справочно)
- [ ] [40000261:107952](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000261-107952) 04 · Микросервисная архитектура UniFlow (FRAME, справочно)
- [ ] [40000259:105998](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-105998) 05 · Сервисы UniFlow и шина NATS (FRAME, справочно)
- [ ] [40000261:107972](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000261-107972) 06 · Что происходит при отказе сервиса? (FRAME, справочно)
- [ ] [40000259:106067](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106067) 07 · Единая инфраструктура UniFlow (FRAME, справочно)
- [ ] [40000259:105976](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-105976) 08 · Два способа интеграции с ВятГУ (FRAME, справочно)
- [ ] [40000259:106049](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106049) Архив · 09 · Открытая спецификация OpenAPI 3.0.3 (FRAME, справочно)
- [ ] [40000259:106087](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106087) 09 · У помощника два режима работы (FRAME, справочно)
- [ ] [40000259:106105](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106105) 10 · «Дают ли общежитие магистрантам?» (FRAME, справочно)
- [ ] [40000259:106127](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106127) 11 · Что увидит студент, если данных мало (FRAME, справочно)
- [ ] [40000259:106146](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106146) 12 · Как помощник читает разные форматы (FRAME, справочно)
- [ ] [40000259:106165](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106165) 13 · Один конспект из нескольких файлов (FRAME, справочно)
- [ ] [40000259:106187](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106187) 14 · Сколько заняла расшифровка лекции (FRAME, справочно)
- [ ] [40000259:106203](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106203) 15 · Какие мощности нужны для пилота (FRAME, справочно)
- [ ] [40000259:106222](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106222) Архив · 16 · Что проверить до подключения студентов (FRAME, справочно)
- [ ] [40000259:106241](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106241) 16 · От дизайн-системы к двум кабинетам (FRAME, справочно)
- [ ] [40000259:106306](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106306) 17 · Единый учебный контур UniFlow (FRAME, справочно)
- [ ] [40000259:106352](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106352) 18 · Расписание и перекличка (FRAME, справочно)
- [ ] [40000259:106420](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106420) 19 · От вопроса к источнику (FRAME, справочно)
- [ ] [40000259:106450](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106450) 20 · Какие события важны вам? (FRAME, справочно)
- [ ] [40000259:106524](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106524) 21 · UniFlow в работе (FRAME, справочно)
- [ ] [40000259:106532](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106532) 22 · Как будем развивать единый учебный контур (FRAME, справочно)
- [ ] [40000259:106551](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000259-106551) 23 · Начнём с одной учебной группы (FRAME, справочно)

## [40000251:105829](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105829) UniFlow · Питч для ВятГУ · 17 слайдов

- [ ] [40000251:105830](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105830) 01 · UniFlow (FRAME, справочно)
- [ ] [40000251:105844](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105844) 02 · «Я отправила работу. Вы её видите?» (FRAME, справочно)
- [ ] [40000251:105873](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105873) 03 · Три сервиса ВятГУ в одном приложении (FRAME, справочно)
- [ ] [40000251:106086](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-106086) 04 · Полный редизайн двух кабинетов (FRAME, справочно)
- [ ] [40000251:105902](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105902) 05 · Одна работа в двух кабинетах (FRAME, справочно)
- [ ] [40000251:105958](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105958) 06 · Одно задание для всей группы (FRAME, справочно)
- [ ] [40000251:105922](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105922) 07 · «Успела ли я сдать вовремя?» (FRAME, справочно)
- [ ] [40000251:105940](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105940) 08 · «Кому ещё нужно ответить?» (FRAME, справочно)
- [ ] [40000251:105976](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105976) 09 · «Аудиторию не поменяли?» (FRAME, справочно)
- [ ] [40000251:105995](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-105995) 10 · Перекличка без чтения списка (FRAME, справочно)
- [ ] [40000251:106013](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-106013) 11 · «Как оформить академический отпуск?» (FRAME, справочно)
- [ ] [40000251:106030](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-106030) 12 · «Что повторить перед зачётом?» (FRAME, справочно)
- [ ] [40000251:106048](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-106048) 13 · «Куда обратиться с вопросом?» (FRAME, справочно)
- [ ] [40000251:106066](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-106066) 14 · «Что мне важно не пропустить?» (FRAME, справочно)
- [ ] [40000255:105829](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000255-105829) 15 · Как устроен UniFlow (FRAME, справочно)
- [ ] [40000252:105829](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000252-105829) 16 · Как подключить UniFlow к ВятГУ (FRAME, справочно)
- [ ] [40000251:106104](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000251-106104) 17 · Начнём с одной учебной группы (FRAME, справочно)

## [40000244:105829](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105829) UniFlow · Хакатон · PDF

- [ ] [40000244:105830](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105830) 01 · UniFlow (FRAME, справочно)
- [ ] [40000244:105838](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105838) 02 · Что объединяет UniFlow (FRAME, справочно)
- [ ] [40000249:105829](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000249-105829) 03 · Два кабинета (FRAME, справочно)
- [ ] [40000244:105863](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105863) 04 · Учебный день (FRAME, справочно)
- [ ] [40000244:105871](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105871) 05 · Задания и тесты (FRAME, справочно)
- [ ] [40000244:105879](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105879) 06 · Курсы и группы (FRAME, справочно)
- [ ] [40000244:105887](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105887) 07 · Посещаемость (FRAME, справочно)
- [ ] [40000244:105895](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105895) 08 · Проверка работ (FRAME, справочно)
- [ ] [40000244:105903](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105903) 09 · Поиск документов (FRAME, справочно)
- [ ] [40000244:105910](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105910) 10 · Краткий конспект (FRAME, справочно)
- [ ] [40000244:105917](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105917) 11 · Сессия и поддержка (FRAME, справочно)
- [ ] [40000244:105925](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105925) 12 · Темы и уведомления (FRAME, справочно)
- [ ] [40000249:105849](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000249-105849) 13 · Редизайн и UI-кит (FRAME, справочно)
- [ ] [40000244:105934](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=40000244-105934) 14 · Единый контур ВятГУ (FRAME, справочно)

## [79:1435](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=79-1435) Icon

- [ ] [80:1436](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=80-1436) Section 1 (SECTION, справочно)

## [6:71](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=6-71)    - Linear

- [ ] [86:11532](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-11532) Money (FRAME, справочно)
- [ ] [86:12305](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-12305) Type, Paragraph, Character (FRAME, справочно)
- [ ] [86:12619](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-12619) Video, Audio, Image (FRAME, справочно)
- [ ] [86:13394](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-13394) Arrow (FRAME, справочно)
- [ ] [86:13910](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-13910) outline (FRAME, справочно)
- [ ] [86:14942](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-14942) Weather (FRAME, справочно)
- [ ] [86:15116](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-15116) Users (FRAME, справочно)
- [ ] [86:15298](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-15298) Files (FRAME, справочно)
- [ ] [86:15363](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-15363) Emails, Messages (FRAME, справочно)
- [ ] [86:15683](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-15683) Design, Tools (FRAME, справочно)
- [ ] [86:16141](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-16141) Location (FRAME, справочно)
- [ ] [86:16384](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-16384) Shop (FRAME, справочно)
- [ ] [86:16535](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-16535) School, Learning (FRAME, справочно)
- [ ] [86:16683](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-16683) Grid (FRAME, справочно)
- [ ] [86:17086](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-17086) Delivery (FRAME, справочно)
- [ ] [86:17264](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-17264) Crypto Currency (FRAME, справочно)
- [ ] [86:17339](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-17339) Security (FRAME, справочно)
- [ ] [86:17595](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-17595) Content (FRAME, справочно)
- [ ] [86:17927](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-17927) Notifications (FRAME, справочно)
- [ ] [86:18005](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-18005) Programing (FRAME, справочно)
- [ ] [86:18278](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-18278) Settings (FRAME, справочно)
- [ ] [86:18437](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-18437) Archive (FRAME, справочно)
- [ ] [86:18539](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-18539) Time (FRAME, справочно)
- [ ] [86:18713](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-18713) Support, Like, Question (FRAME, справочно)
- [ ] [86:18925](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-18925) Computers, Devices, Electronics (FRAME, справочно)
- [ ] [86:19418](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-19418) Call (FRAME, справочно)
- [ ] [86:19491](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-19491) Car - Linear (FRAME, справочно)
- [ ] [86:19581](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-19581) Business (FRAME, справочно)
- [ ] [86:19764](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-19764) Essetional (FRAME, справочно)
- [ ] [86:20597](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-20597) Building (FRAME, справочно)
- [ ] [86:20735](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-20735) Astrology (FRAME, справочно)
- [ ] [86:20794](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=86-20794) Search (FRAME, справочно)

## [7:17477](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=7-17477)    - Bulk

- [ ] [8:15148](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-15148) Search  (FRAME, справочно)
- [ ] [8:15235](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-15235) Astrology  (FRAME, справочно)
- [ ] [8:15287](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-15287) Building  (FRAME, справочно)
- [ ] [8:15412](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-15412) Business  (FRAME, справочно)
- [ ] [8:15583](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-15583) Call (FRAME, справочно)
- [ ] [8:15662](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-15662) Computers, Devices, Electronics (FRAME, справочно)
- [ ] [8:16161](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-16161) Essetional (FRAME, справочно)
- [ ] [8:17017](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-17017) Car - Linear (FRAME, справочно)
- [ ] [8:17117](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-17117) Support, Like, Question (FRAME, справочно)
- [ ] [8:17330](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-17330) Time  (FRAME, справочно)
- [ ] [8:17479](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-17479) Archive  (FRAME, справочно)
- [ ] [8:17575](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-17575) Settings (FRAME, справочно)
- [ ] [8:17722](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-17722) Programing (FRAME, справочно)
- [ ] [8:17969](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-17969) Notifications (FRAME, справочно)
- [ ] [8:18039](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-18039) Content (FRAME, справочно)
- [ ] [8:18384](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-18384) Crypto Currency (FRAME, справочно)
- [ ] [8:18447](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-18447) Grid (FRAME, справочно)
- [ ] [8:18835](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-18835) Security (FRAME, справочно)
- [ ] [8:19105](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-19105) Delivery (FRAME, справочно)
- [ ] [8:19277](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-19277) School, Learning (FRAME, справочно)
- [ ] [8:19404](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-19404) Shop (FRAME, справочно)
- [ ] [8:19541](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-19541) Location (FRAME, справочно)
- [ ] [8:19800](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-19800) Design, Tools (FRAME, справочно)
- [ ] [8:20243](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-20243) bulk (FRAME, справочно)
- [ ] [8:21372](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-21372) Emails, Messages (FRAME, справочно)
- [ ] [8:21691](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-21691) Files (FRAME, справочно)
- [ ] [8:21754](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-21754) Users (FRAME, справочно)
- [ ] [8:21916](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-21916) Weather (FRAME, справочно)
- [ ] [8:22076](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-22076) Arrow (FRAME, справочно)
- [ ] [8:22574](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-22574) Video, Audio, Image (FRAME, справочно)
- [ ] [8:23286](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-23286) Type, Paragraph, Character (FRAME, справочно)
- [ ] [8:23586](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-23586) Money (FRAME, справочно)
- [ ] [8:24321](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-24321) Used (SECTION, справочно)

## [6:69](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=6-69) ----------------------------------------



## [0:1](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=0-1) Thumbnail

- [ ] [4:787](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=4-787) Tab Bar (FRAME, справочно)
- [ ] [8:31588](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=8-31588) Frame 1 (FRAME, справочно)
- [ ] [4:881](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=4-881) image 1 (RECTANGLE, справочно)
- [ ] [12:7703](https://www.figma.com/design/9i1xxexhKhX4e3yuEh8Lrd?node-id=12-7703) Thumbnail (FRAME, справочно)


## Сводка текущей проверки

Продолжение проверки: обычное задание `40000115:16329` и `40000115:18101` частично перенесено в отдельный студенческий экран. Chromium с тестовым API, 320/402/1440 px: открытие, возврат, выбор и удаление файла, отказ для неподходящего формата, открытие и закрытие вариантов, ширина документа; снимки `/private/tmp/uf-full-<ширина>-assignment.png`, сценарий `/private/tmp/uf-assignment.cjs`. Выбор варианта на сервере, история, оценки и остальные состояния ещё требуют проверки. В контракте сдачи только один PDF/DOCX без комментария; отдельные критерии, материалы задания, преподаватель и максимальный балл в текущем DTO задания не получены. Экран остаётся открытым.

Дополнительно на 320/402/1440 проверены multipart-запрос с тестовым PDF и искусственный ответ HTTP 500: сообщение отображается, файл остаётся выбранным для повторной отправки. Сценарии `/private/tmp/uf-assignment-submit.cjs` и `/private/tmp/uf-assignment-error.cjs`; реальное хранилище и сервер не проверялись.

Модальное окно `40000115:16749` частично перенесено: вариант предварительно выбирается и закрепляется по подтверждению, заполненные варианты недоступны. На 320/402/1440 проверены выбор, отмена и подтверждение с проверкой payload тестового API (`/private/tmp/uf-assignment-variant.cjs`). Исправлено перекрытие нижней навигацией; повторный выбор и серверные конфликты ещё требуют проверки.

Искусственный конфликт HTTP 409 при выборе варианта проверен на 320/402/1440 (`/private/tmp/uf-assignment-conflict.cjs`): ошибка видна внутри открытого диалога. Повторный выбор и реальный сервер остаются непроверенными.

На тех же ширинах проверены отображение последней сдачи, истории предыдущей попытки и оценки с комментарием (`/private/tmp/uf-assignment-history.cjs`). Отсутствие выбора варианта не блокирует сдачу: действующий серверный сценарий не требует его наличия, хотя один из прототипов показывает такое условие; этот разрыв контракта остаётся открытым.

Состояние готовности `40000115:16999` частично сверено: после выбора файла панель на телефоне поднимается выше описания, показывает имя, размер и статус до отправки. Проверены выбор, удаление и недоступность пустой отправки на 320/402/1440 (`/private/tmp/uf-assignment-ready.cjs`, снимки `/private/tmp/uf-assignment-ready-<ширина>.png`). Прототип показывает несколько файлов и комментарий, тогда как текущий API принимает только один файл без комментария.

Состояние «На проверке» `40000115:17250` частично сверено: панель перемещена вверх на мобильном, повторная сдача открывается отдельным действием только при разрешении. Chromium 320/402/1440 с тестовым API проверил наличие и отсутствие этого действия и историю (`/private/tmp/uf-assignment-history.cjs`, `/private/tmp/uf-assignment-submitted.cjs`, снимки `/private/tmp/uf-full-<ширина>-submitted.png`). Визуальные детали и остальные статусы не закрыты.

Отмена повторной сдачи и повторное открытие формы проверены на 320/402/1440 (`/private/tmp/uf-assignment-cancel.cjs`).

Тест: `40000129:25026`, `40000129:29897` частично сверены и изменены. Chromium с тестовым API на 320/402/1440: выбор ответа, карта вопросов, вперёд/назад, ширина документа; `/private/tmp/uf-quiz-<ширина>.png`. Ошибки, таймер, результат и остальные состояния ещё открыты.

Дополнительно на тех же ширинах проверены намеренный HTTP 500 при сохранении ответа, повтор и диалог незавершённого теста (`/private/tmp/uf-quiz-error.cjs`); исправлено перекрытие диалога нижней навигацией. Таймер и результат проверены отдельно ниже.

Состояния результата и истечения времени частично сверены с `40000129:26560` и `40000129:28112`: результат и истёкшая попытка проверены на 320/402/1440, переход таймера — на 402/1440 (`/private/tmp/uf-quiz-result.cjs`, `/private/tmp/uf-quiz-timer.cjs`, снимки `/private/tmp/uf-quiz-result-<ширина>.png` и `/private/tmp/uf-quiz-expired-<ширина>.png`). Автоотправки по истечении времени и данных о проходном пороге и разборе в API нет. Десктопные макеты и реальный API ещё не проверены.

Оценки и экзамены: `40000156:48493`, `40000158:47652`, `40000158:48759` частично сверены. Добавлены работы на проверке, фильтр и детали экзамена по данным расписания. Chromium с тестовым API 320/402/1440: фильтр, детали и возврат; `/private/tmp/uf-records-<ширина>-pending.png`, `/private/tmp/uf-records-<ширина>-exam.png`. Внешний вид и остальные состояния ещё требуют проверки; консультации и материалы не связаны с экзаменом в доступном контракте.

Обращения и FAQ: частично сверены `40000162:58378`, `40000162:64685`, `40000162:55405`, `40000162:55847`. Компонентный Chromium с тестовым API 320/402/1440: категория и статья с возвратом, поиск с сохранением запроса, форма, отмена, создание обращения и ответ, payload и ширина документа; `/private/tmp/uf-support-<ширина>-faq.png`, `/private/tmp/uf-support-<ширина>-create.png`, сценарий `/private/tmp/uf-support-check.cjs`. Проверка через Workspace приведена ниже. Вложения и отдельные промежуточные статусы в контракте отсутствуют.

Дополнительный прогон Workspace на 320/402/1440: ошибка загрузки и повтор, пустые списки, ошибка создания с сохранением полей и повтор, пустая выдача FAQ и возвраты (`/private/tmp/uf-support-workspace.cjs`, `/private/tmp/uf-workspace-<ширина>-<состояние>.png`). Сообщение об успешной отправке сохраняется при переходе в FAQ, ошибка загрузки дублируется, мобильная шапка FAQ расходится с макетом; реальные API и все статусы остаются открытыми.

Дополнительная сверка оценок и сессии: `40000156:40219`, `40000156:40793`, `40000156:41963`, `40000158:47156`, `40000158:48177`. Обновлены сетка и двухколоночная сессия; Chromium 320/402/1440 с тестовым API проверил фильтр, дисциплину, детали и возвраты (`/private/tmp/uf-records-<ширина>-course.png`). Переходы из карточек работ, точные ресурсы и отсутствующие в API связи остаются открытыми.

Преподавательское расписание: частичная сверка `40000209:69514`, `40000209:69849`, `40000209:71747`. Изолированный компонент с тестовым API в Chromium 320/402/1440: день, неделя, пустая следующая неделя, возврат к сегодня, отказ PUT и повтор изменения аудитории; снимки `/private/tmp/uf-teacher-calendar-<ширина>-day.png` и `-week.png`. Недельная сетка и модальное окно ещё не соответствуют макету, переход к посещаемости ограничен текущей группой; полный Workspace и реальный API ещё не проверены.

Недельная сетка дополнительно сверена с `40000209:69849` и мобильным списком `40000209:70364`: на десктопе занятия размещены по фактическому времени и открывают день, на мобильном сохранён список. Повторно проверены день, неделя, пустая неделя, сегодня и ошибка с повтором сохранения аудитории на 320/402/1440. Полный Workspace, наложения и состояние изменения аудитории ещё открыты.

Дополнительно полный Workspace преподавателя с тестовым API на 320/402/1440: навигация в расписание, день и неделя, событие → день на десктопе, ошибка и повтор изменения аудитории, ошибка загрузки и повтор, пустая неделя, сегодня и переход к посещаемости активной группы (`/private/tmp/uf-teacher-workspace-check.cjs`, снимки `/private/tmp/uf-teacher-workspace-<ширина>-<состояние>.png`). Исправлено бесконечное состояние загрузки при ошибке расписания. Модальное окно изменения, выбор конкретной пары и реальные серверные записи остаются открытыми.

Проверка работ преподавателя: частично сверены `40000225:85212` и `40000225:84919`. Изолированный TeacherScreens с тестовыми данными, Chromium 320/402/1440: поиск и пустая выдача, вкладки по статусам, открытие и возврат, ширина документа (`/private/tmp/uf-review-check.cjs`, `/private/tmp/uf-review-<ширина>.png`). Реальный API, оценивание и возврат работы не проверены; вариант и число файлов отсутствуют в DTO очереди.

ИИ-помощник: частичная сверка `40000171:70297` и `40000171:70640`. Chromium с тестовым API 320/402/1440: ввод, искусственная ошибка 500, повтор, ответ, закрытие, вложение и удаление файла с восстановлением черновика; снимки `/private/tmp/uf-ai-<состояние>-<ширина>.png`. Остальные состояния и реальные данные ещё требуют проверки.

Дополнительно сверены приветствия `40000171:69683` и `40000171:70640`: на 320/402/1440 проверены имя, быстрая тема, тело запроса, ожидание и ответ (`/private/tmp/uf-ai-topic.cjs`, `/private/tmp/uf-ai-wait-<ширина>.png`). Другие темы и реальный API ещё открыты; проверка конспекта приведена ниже.

Конспект с тестовым API: создание, опрос состояния, отмена и скачивание Markdown с проверкой содержимого на 402/1440; неподдерживаемый формат и HTTP 503 на 320/402/1440. После ошибки или отмены выбранные файлы сохраняются для повтора (`/private/tmp/uf-ai-export.cjs`, `/private/tmp/uf-ai-summary-error.cjs`). Отдельный рабочий кадр конспекта в реестре не найден; реальный API и системное меню мобильного устройства не проверены.

Уведомления: частично сверены `40000178:75333`, `40000178:76735`, `40000178:75969`, `40000178:77447`. Chromium 320/402/1440 с тестовым API, включая десктопный popover: все и непрочитанные, ошибка отметки и повтор, прочитать все, пустое состояние и настройки (`/private/tmp/uf-inbox-workspace.cjs`, `/private/tmp/uf-inbox-<ширина>-<состояние>.png`). Переход в настройки теперь закрывает окно. API содержит body, readAt, createdAt и id, но не тип и адрес назначения; тематические иконки и переходы из макета по этим данным недоступны. Остальные состояния и реальный API не проверены.

Поиск: частично сверены десктопные `40000178:77954` и `40000178:78224`; поиск теперь открывается поверх текущего экрана. Chromium 320/402/1440 с тестовым API: ошибка материалов и повтор, категории результатов, пустая выдача, очистка и переходы к курсу, заданию и материалам; Escape на десктопе и история запроса на мобильном (`/private/tmp/uf-search-workspace.cjs`, `uf-search-assignment.cjs`, `uf-search-material.cjs`, `uf-search-return.cjs`; снимки `/private/tmp/uf-search-<ширина>-<состояние>.png`). Материал открывает вкладку курса, не конкретный файл; тестов в используемом каталоге поиска нет. Прямой возврат из курса ведёт к списку курсов; реальный API и остальные сочетания выдачи ещё открыты.

Дополнительная первичная проверка задания: получены макет и действия узла `40000115:16329` (Mobile, 402 px). Прототип содержит возврат, выбор файла с переходом к состоянию готовности `40000115:16999` и переходы нижней навигации. В текущем `AssignmentPanel` есть выбор варианта и форма отправки файла, но композиция карточек и отдельное состояние готовности ещё не перенесены. Комментарий в макете предусмотрен только при поддержке API. Браузерная проверка этого узла и остальных состояний ещё не проводилась; пункт остаётся открытым.

Первичная проверка кода оценок и экзаменов: строки экзаменов и результатов пока не открывают детали или пересдачу; список последних оценок исключает работы на проверке, а отображаемая дата берётся из срока сдачи. При переключении на экзамены после открытия дисциплины сохраняется её заголовок. Эти наблюдения требуют сверки с контрактом и браузерной проверки; раздел не завершён.

Реестр содержит 578 элементов рабочих разделов, 6 350 строк действий прототипа и 383 условных перехода. Это инвентаризация, не подтверждение переноса. Пункты отдельных состояний остаются открытыми до сверки и проверки.

| Раздел | Что уже проверено | Что осталось |
|---|---|---|
| Авторизация | Секция 25, 10 кадров Mobile/Desktop, Chromium 320/402/1440 с подменённым API; заполнение, ошибки, повторы, фокус, сессия | Реальный вход через MAX/VK/Telegram и проверка на реальном API |
| Профиль, настройки, «Ещё», поиск | Секции 9, 18, 19, 24; Chromium 320/402/1440; поиск/очистка, тема, выход, базовая навигация | Desktop search overlay, сочетания выдачи и история/сеть. Фото и часть учебных полей отсутствуют в DTO |
| Учёба и расписание | Секция 4 и мобильный/десктопный список курсов, материалы, задания, объявления; расписание и неделя, Chromium 402/1440, тестовые API | Сверка деталей и пустых/ошибочных состояний. Прототипная модалка выбора срока ещё не сопоставлена |
| Задания и тесты | Список и вкладки частично проверены на предыдущем прогоне | Все варианты сдачи, вложения, проверки, 34 состояния теста Mobile/Desktop, автосохранение и таймер |
| Посещаемость студента | Добавлены шапка занятия, сводка, история, фильтры, детали записи и отдельное окно сканирования. Chromium 402/1440, фильтр статуса и открытие/закрытие сканера прошли на тестовых API | Сверить остаток композиции с исходными кадрами. Сводка рассчитана по последним загруженным записям, поскольку источник ограничен 100 строками. Повторить на реальном API и проверить разрешение/отказ камеры и серверные ответы |
| Оценки и экзамены | Код имеет список семестров, фильтры, детали и состояния загрузки | Полная сверка с 4 кадрами Mobile/Desktop и браузерный сценарий |
| Обращения, FAQ, ИИ и уведомления | Figma кадры и переходы внесены в реестр | Сквозная функциональная проверка всех состояний и сверка внешнего вида |
| Кабинет преподавателя | Исправлены маршруты проверки сдачи, внутреннее состояние навигации и календарная выборка. Агент проверил основное открытие и возвраты на 402/1440 | Полная сверка 11 секций и вариантов, QR, форм, пустых/ошибочных состояний и операций сохранения |

Сборочный прогон проходит. Дополнительный Chromium прогон проверил посещаемость, фильтры и окно сканирования на ширинах 402 и 1440 px. Протокол последней проверки курсов и основных разделов: `/private/tmp/uf-full-student.cjs`. Снимки: `/private/tmp/uf-full-<ширина>-<раздел>.png`. Внешние вызовы заменены тестовыми ответами. Кнопки, которые меняют серверные данные, на реальном API этим прогоном не проверялись.

Отдельно переносить лендинги презентации и секции с пометкой «Архив · Не передавать в разработку» не нужно. Компонентные страницы используются как справочник визуальной системы.
