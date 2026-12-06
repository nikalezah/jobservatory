import type { VacancyStatus } from "../../shared/schemas";

export const en = {
  nav: { vacancies: "Vacancies", search: "Search", runs: "Agent runs" },
  preferences: {
    language: "Language",
    theme: "Theme",
    themes: { system: "Auto", light: "Light", dark: "Dark" },
  },
  actions: {
    add: "Add",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    copy: "Copy",
    close: "Close",
  },
  validation: { required: "Required" },
  status: {
    new: "New",
    interested: "Interested",
    dismissed: "Not a fit",
  } satisfies Record<VacancyStatus, string>,
  vacancies: {
    title: "Vacancies",
    tabs: {
      new: "New",
      interested: "Interested",
      dismissed: "Not a fit",
      all: "All",
    } satisfies Record<VacancyStatus | "all", string>,
    allSources: "All sources",
    emptyTitle: "Nothing here yet",
    emptyDescription:
      "Vacancies appear here after the agent runs a search. The Agent runs page explains how to connect it.",
    columns: {
      vacancy: "Vacancy",
      location: "Location",
      salary: "Salary",
      source: "Source",
      added: "Added",
      status: "Status",
    },
    addedByYou: "You",
  },
  vacancyForm: {
    title: "New vacancy",
    url: "URL",
    name: "Title",
    company: "Company",
    location: "Location and work format",
    locationPlaceholder: "Remote, Moscow",
    salary: "Salary",
    description: "Description",
    duplicate: "A vacancy with this URL already exists.",
  },
  vacancySheet: {
    open: "Open vacancy",
    status: "Status",
    source: "Source",
    added: "Added",
    byAgent: "by the agent",
    byYou: "by you",
    agentNote: "Agent's note",
    description: "Description",
    backToNew: "Back to new",
  },
  search: {
    title: "Search",
    criteriaTitle: "Criteria",
    criteriaDescription:
      "Describe in your own words what job you are looking for: role, stack, work format, salary and what to avoid. The agent checks every vacancy against it.",
    criteriaLabel: "What I'm looking for",
    criteriaPlaceholder:
      "Senior backend in TypeScript, remote or Moscow, from 300k RUB. No outstaffing, no crypto.",
    saved: "Saved",
    sourcesTitle: "Sources",
    sourcesDescription:
      "Sites the agent goes through. Vacancies found on a source stay when you delete the source.",
    sourcesEmptyTitle: "No sources yet",
    sourcesEmptyDescription:
      "Add a job site and tell the agent how to search it.",
    columns: {
      source: "Source",
      instructions: "Instructions",
      enabled: "Enabled",
    },
    signIn: "sign-in",
    confirmDelete: (name: string) => `Delete the source "${name}"?`,
  },
  sourceForm: {
    newTitle: "New source",
    editTitle: "Edit source",
    name: "Name",
    url: "URL",
    urlDescription:
      "The page where the agent starts, such as search results with your filters applied.",
    instructions: "Instructions for the agent",
    instructionsDescription:
      "How to work with this source: which filters to set, how many pages to look through, what to watch for.",
    requiresLogin: "Requires sign-in",
    requiresLoginDescription:
      "The agent needs a browser where you are already signed in to this site.",
    enabled: "Enabled",
    enabledDescription: "The agent only goes through enabled sources.",
  },
  runs: {
    title: "Agent runs",
    emptyTitle: "No runs yet",
    emptyDescription:
      "Here you will see when the agent searched, what it found and what got in its way.",
    columns: {
      started: "Started",
      duration: "Duration",
      saved: "Saved",
      skipped: "Skipped",
      summary: "Summary",
    },
    unfinished: "unfinished",
    minutes: (count: number) => `${count} min`,
    connectTitle: "Connect the agent",
    connectDescription:
      'Run this command once, then ask Claude Code to "find new vacancies through jobservatory". The agent can also do everything this UI can: change the criteria and sources, show vacancies and change their status.',
    copied: "Copied",
  },
};

export type Messages = typeof en;

export const ru: Messages = {
  nav: { vacancies: "Вакансии", search: "Поиск", runs: "Запуски агента" },
  preferences: {
    language: "Язык",
    theme: "Тема",
    themes: { system: "Авто", light: "Светлая", dark: "Тёмная" },
  },
  actions: {
    add: "Добавить",
    save: "Сохранить",
    edit: "Изменить",
    delete: "Удалить",
    copy: "Копировать",
    close: "Закрыть",
  },
  validation: { required: "Обязательное поле" },
  status: {
    new: "Новая",
    interested: "Интересная",
    dismissed: "Не подходит",
  },
  vacancies: {
    title: "Вакансии",
    tabs: {
      new: "Новые",
      interested: "Интересные",
      dismissed: "Не подходят",
      all: "Все",
    },
    allSources: "Все источники",
    emptyTitle: "Здесь пока пусто",
    emptyDescription:
      "Вакансии появятся здесь после того, как агент проведёт поиск. Как его подключить, написано на странице «Запуски агента».",
    columns: {
      vacancy: "Вакансия",
      location: "Локация",
      salary: "Зарплата",
      source: "Источник",
      added: "Добавлена",
      status: "Статус",
    },
    addedByYou: "Вы",
  },
  vacancyForm: {
    title: "Новая вакансия",
    url: "URL",
    name: "Название",
    company: "Компания",
    location: "Локация и формат работы",
    locationPlaceholder: "Удалённо, Москва",
    salary: "Зарплата",
    description: "Описание",
    duplicate: "Вакансия с таким URL уже есть.",
  },
  vacancySheet: {
    open: "Открыть вакансию",
    status: "Статус",
    source: "Источник",
    added: "Добавлена",
    byAgent: "агентом",
    byYou: "вами",
    agentNote: "Заметка агента",
    description: "Описание",
    backToNew: "Вернуть в новые",
  },
  search: {
    title: "Поиск",
    criteriaTitle: "Критерии",
    criteriaDescription:
      "Опишите своими словами, какую работу ищете: роль, стек, формат работы, зарплату и чего избегать. Агент сверяет с этим каждую вакансию.",
    criteriaLabel: "Что я ищу",
    criteriaPlaceholder:
      "Senior backend на TypeScript, удалённо или Москва, от 300 тыс. ₽. Без аутстаффа и крипты.",
    saved: "Сохранено",
    sourcesTitle: "Источники",
    sourcesDescription:
      "Сайты, которые обходит агент. Найденные на источнике вакансии остаются, если источник удалить.",
    sourcesEmptyTitle: "Источников пока нет",
    sourcesEmptyDescription:
      "Добавьте сайт с вакансиями и объясните агенту, как на нём искать.",
    columns: {
      source: "Источник",
      instructions: "Инструкции",
      enabled: "Включён",
    },
    signIn: "нужен вход",
    confirmDelete: (name: string) => `Удалить источник «${name}»?`,
  },
  sourceForm: {
    newTitle: "Новый источник",
    editTitle: "Изменить источник",
    name: "Название",
    url: "URL",
    urlDescription:
      "Страница, с которой агент начинает, например результаты поиска с вашими фильтрами.",
    instructions: "Инструкции для агента",
    instructionsDescription:
      "Как работать с этим источником: какие фильтры ставить, сколько страниц просматривать, на что обращать внимание.",
    requiresLogin: "Нужен вход",
    requiresLoginDescription:
      "Агенту нужен браузер, в котором вы уже вошли на этот сайт.",
    enabled: "Включён",
    enabledDescription: "Агент обходит только включённые источники.",
  },
  runs: {
    title: "Запуски агента",
    emptyTitle: "Запусков пока нет",
    emptyDescription:
      "Здесь будет видно, когда агент искал, что нашёл и что ему помешало.",
    columns: {
      started: "Начало",
      duration: "Длительность",
      saved: "Сохранено",
      skipped: "Пропущено",
      summary: "Итог",
    },
    unfinished: "не завершён",
    minutes: (count: number) => `${count} мин`,
    connectTitle: "Подключение агента",
    connectDescription:
      "Выполните эту команду один раз, затем попросите Claude Code «найди новые вакансии через jobservatory». Агент умеет всё, что и этот интерфейс: менять критерии и источники, показывать вакансии и менять их статус.",
    copied: "Скопировано",
  },
};
