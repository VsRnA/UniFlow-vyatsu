# UniFlow UI-kit

Публичный вход: `src/shared/ui`. Токены и стили загружаются через `index.ts`.

## Состав

- Основа: `Button`, `IconButton`, `Typography`, `TextField`, `SelectField`, `Tag`, `Avatar`, `Score`, `ScoreCards`, `Progress`, `Switch`, `Surface`, `Divider`, `ListItem`, `Pagination`, `FilterBar`, `Tabs`.
- Навигация: `NavigationItem`, `NavigationAccount`, `NavigationSidebar`, `NavigationHeader`, `DesktopHeader`, `RoleSwitcher`, `BottomNavigation`, `Toolbar`.
- Главная и расписание: `CurrentLesson`, `ScheduleChangeBanner`, `ScheduleDayChip`, `ScheduleEvent`, `CurrentQrSession`, `QrScannerPanel`, `ExamPreviewCard`, `CourseActivityRow`, `NewsCard`, `EventCard`.
- Учёба: `CourseCard`, `CourseHeader`, `MaterialRow`, `AnnouncementRow`, `HomeworkCard`, `PromoCard`, `Widget`, `Container`, `NewBadge`.
- Задания и тесты: `AssignmentRow`, `AssignmentOverview`, `AssignmentDescription`, `AssignmentMaterials`, `FileUpload`, `AttachmentRow`, `VariantOption`, `SubmissionPanel`, `FeedbackPanel`, `GradeResult`, `GradeStatus`, `TestAnswer`, `QuestionNumber`, `AutosaveStatus`, `TestTimer`, `TestResult`, `TestReview`, `TestPrompt`, `TestConditions`, `TestConfirmation`.
- Посещаемость: `AttendancePanel`, `AttendanceHistoryRow`, `AttendanceSummary`, `AttendanceDistribution`.
- Оценки и экзамены: `GradeSubject`, `GradeWorkRow`, `SemesterCard`, `ExamParameter`.
- Профиль, помощь и настройки: `ProfileIdentity`, `ProfilePhoto`, `SettingsRow`, `SettingsToggleRow`, `SupportCategory`, `AuthCard`, `AuthNotice`.
- Чат, AI, поиск и уведомления: `ChatListItem`, `MessageBubble`, `StatusIcon`, `AssistantHeader`, `AssistantMessage`, `AssistantComposer`, `SearchField`, `NotificationItem`, `NotificationFilters`.
- Графика: `Artwork` с ресурсами из Figma и `Mascot` (оригинальная сова из 7 SVG-слоёв, размеры 28/48/100 px). Фото женщины вынесено в профильный ресурс `profile-avatar-reference.png`.

Компоненты принимают контентные слоты для иконок, медиа и действий. API и данные экранов остаются у вызывающей стороны. Для тёмного оформления задайте `data-uf-theme="dark"` на корневом контейнере.
