import { Logger } from "@nestjs/common";
import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

// Регистрируем необходимые компоненты Chart.js для мульти-типового графика
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

export class HistoryHandler {
  constructor(
    private apiClient: any,
    private keyboard: any,
    private foodAnalysis: any,
    private stateManager: any,
    private logger: Logger,
  ) {}
  async handleYearSelection(ctx: any) {
    try {
      const match = ctx.match[0].match(/year_(\d+)/);
      if (!match) return;

      const selectedYear = parseInt(match[1]);
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState?.currentHistory || !userState.historyFlow) {
        await ctx.answerCbQuery("Ошибка: история не найдена");
        return;
      }

      const monthsSet = new Set<number>();
      for (const entry of userState.currentHistory) {
        const date = new Date(entry.timestamp);
        if (date.getFullYear() === selectedYear)
          monthsSet.add(date.getMonth() + 1);
      }

      const months = Array.from(monthsSet).sort((a, b) => b - a);

      userState.historyFlow.selectedYear = selectedYear;
      userState.historyFlow.availableMonths = months;
      userState.historyFlow.step = "selectingMonth";
      this.stateManager.setUserState(ctx.from.id, userState);

      const headerText = `📅 ${selectedYear}\n\nВыберите месяц:`;

      await ctx.editMessageText(headerText);
      await ctx.editMessageReplyMarkup(
        this.keyboard.getMonthSelectKeyboard(months, true).reply_markup,
      );
      await ctx.answerCbQuery();
    } catch (error) {
      this.logger.error("Error handling year selection:", error);
      await ctx.answerCbQuery("Ошибка при выборе года");
    }
  }

  async handleMonthSelection(ctx: any) {
    try {
      const match = ctx.match[0].match(/month_(\d+)/);
      if (!match) return;

      const selectedMonth = parseInt(match[1]);
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState?.currentHistory || !userState.historyFlow) {
        await ctx.answerCbQuery("Ошибка: история не найдена");
        return;
      }

      const daysSet = new Set<number>();
      for (const entry of userState.currentHistory) {
        const date = new Date(entry.timestamp);
        if (
          date.getFullYear() === userState.historyFlow.selectedYear &&
          date.getMonth() + 1 === selectedMonth
        ) {
          daysSet.add(date.getDate());
        }
      }

      const days = Array.from(daysSet).sort((a, b) => b - a);

      userState.historyFlow.selectedMonth = selectedMonth;
      userState.historyFlow.availableDays = days;
      userState.historyFlow.step = "selectingDay";
      this.stateManager.setUserState(ctx.from.id, userState);

      const monthNames = [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
      ];
      const month = monthNames[selectedMonth - 1];
      const headerText = `📅 ${userState.historyFlow.selectedYear} ${month}\n\nВыберите день:`;

      await ctx.editMessageText(headerText);
      await ctx.editMessageReplyMarkup(
        this.keyboard.getDaySelectKeyboard(days, true, false).reply_markup,
      );
      await ctx.answerCbQuery();
    } catch (error) {
      this.logger.error("Error handling month selection:", error);
      await ctx.answerCbQuery("Ошибка при выборе месяца");
    }
  }

  async handleDaySelection(ctx: any) {
    try {
      const match = ctx.match[0].match(/day_(\d+)/);
      if (!match) return;

      const selectedDay = parseInt(match[1]);
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState?.currentHistory || !userState.historyFlow) {
        await ctx.answerCbQuery("Ошибка: история не найдена");
        return;
      }

      const entriesForDay = userState.currentHistory.filter((entry: any) => {
        const date = new Date(entry.timestamp);
        return (
          date.getFullYear() === userState.historyFlow!.selectedYear &&
          date.getMonth() + 1 === userState.historyFlow!.selectedMonth &&
          date.getDate() === selectedDay
        );
      });

      if (entriesForDay.length === 0) {
        await ctx.answerCbQuery("Нет записей для этого дня");
        return;
      }

      await ctx.deleteMessage();

      const monthNames = [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
      ];
      const month = monthNames[userState.historyFlow.selectedMonth - 1];
      const dateHeaderText = `📅 ${selectedDay} ${month} ${userState.historyFlow.selectedYear}`;
      await ctx.reply(dateHeaderText);

      for (const entry of entriesForDay) {
        const message = this.foodAnalysis.formatFoodAnalysis({
          dish: entry.mealName,
          estimated_weight_g: 0,
          nutrition: entry.nutrition,
        });

        await ctx.reply(
          `${message}\n\n🕐 ${entry.mealType}\n📅 ${new Date(entry.timestamp).toLocaleDateString()} ${new Date(entry.timestamp).toLocaleTimeString()}`,
          this.keyboard.getRemoveEntryButton(entry.id, entry.isInDiary),
          { parse_mode: "HTML" },
        );
      }

      const headerText = `📅 ${userState.historyFlow.selectedYear} ${month}\n\nВыберите день:`;

      await ctx.reply(
        headerText,
        this.keyboard.getDaySelectKeyboard(
          userState.historyFlow.availableDays,
          true,
          false,
        ),
      );
      await ctx.answerCbQuery();
    } catch (error) {
      this.logger.error("Error handling day selection:", error);
      await ctx.answerCbQuery("Ошибка при выборе дня");
    }
  }

  async handleHistoryCommand(ctx: any) {
    try {
      const telegramId = ctx.from.id.toString();
      const history = await this.apiClient.getHistory(telegramId);

      const userState = this.stateManager.getUserState(ctx.from.id) || {};
      userState.currentHistory = history || [];

      const yearsSet = new Set<number>();
      for (const e of userState.currentHistory) {
        const d = new Date(e.timestamp);
        yearsSet.add(d.getFullYear());
      }
      const years = Array.from(yearsSet).sort((a, b) => b - a);

      userState.historyFlow = userState.historyFlow || {};
      userState.historyFlow.availableYears = years;
      userState.historyFlow.step = "selectingYear";
      userState.historyFlow.startingStep = "selectingYear";
      this.stateManager.setUserState(ctx.from.id, userState);

      const headerText = "📅 Выберите год:";
      await ctx.reply(
        headerText,
        this.keyboard.getYearSelectKeyboard(years, false),
      );
    } catch (error) {
      this.logger.error("Error handling history command:", error);
      await ctx.reply("❌ Ошибка при загрузке истории");
    }
  }

  async handleViewChartCommand(ctx: any) {
    try {
      const telegramId = ctx.from.id.toString();
      const userExists = await this.apiClient.checkUserExists(telegramId);

      if (!userExists) {
        await ctx.reply(
          "❌ Вы не зарегистрированы. Пожалуйста, нажмите /start для регистрации.",
          this.keyboard.getRestartKeyboard(),
        );
        return;
      }

      const historyEntries = await this.apiClient.getHistory(telegramId);
      // Сортируем по убыванию даты — берем самую последнюю запись как референс
      const sortedDesc = [...historyEntries].sort(
        (a: any, b: any) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );
      const latestEntry = sortedDesc[0];

      if (!historyEntries || historyEntries.length === 0) {
        await ctx.reply(
          "📊 Ваша история пуста.",
          this.keyboard.getMainMenuKeyboard(),
        );
        return;
      }

      // Определяем желаемый диапазон: попробуем распарсить аргумент команды (/chart week|month|year|day)
      const text =
        (ctx.message && ctx.message.text) ||
        ctx.update?.callback_query?.data ||
        "";
      let explicitMode: string | null = null;
      const modeMatch = String(text).match(
        /(?:\/)?chart\s+(week|month|year|day)/i,
      );
      if (modeMatch) explicitMode = modeMatch[1].toLowerCase();

      const userState = this.stateManager.getUserState(ctx.from.id) || {
        mode: "deployment",
      };

      // Если нет явного режима и нет состояния выбора — показываем клавиатуру выбора периода
      if (!explicitMode && (!userState || !userState.historyFlow)) {
        await ctx.reply(
          "Выберите период для графика:",
          this.keyboard.getChartPeriodKeyboard(),
        );
        return;
      }

      // Выводим приоритет: явный аргумент команды -> состояние истории -> автоматически по последним данным
      let mode: "year" | "month" | "week" | "day";
      if (explicitMode === "year") mode = "year";
      else if (explicitMode === "month") mode = "month";
      else if (explicitMode === "week") mode = "week";
      else if (explicitMode === "day") mode = "day";
      else if (
        userState?.historyFlow?.selectedYear &&
        !userState.historyFlow.selectedMonth
      )
        mode = "year";
      else if (
        userState?.historyFlow?.selectedYear &&
        userState.historyFlow.selectedMonth &&
        !userState.historyFlow.selectedDay
      )
        mode = "month";
      else if (
        userState?.historyFlow?.selectedYear &&
        userState.historyFlow.selectedMonth &&
        userState.historyFlow.selectedDay
      )
        mode = "day";
      else mode = "day";

      const COLORS = {
        protein: "#10b981",
        carbs: "#3b82f6",
        fat: "#f59e0b",
        calories: "#ef4444",
      };

      const width = 1000;
      const height = 600;
      const chartJSNodeCanvas = new ChartJSNodeCanvas({
        width,
        height,
        backgroundColour: "white",
      });

      const monthNames = [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
      ];

      // Помощники агрегации
      const getDaysInMonth = (y: number, m: number) =>
        new Date(y, m + 1, 0).getDate();

      if (mode === "year") {
        const year =
          userState?.historyFlow?.selectedYear ||
          new Date(latestEntry.timestamp).getFullYear();
        const entries = historyEntries.filter(
          (e: any) => new Date(e.timestamp).getFullYear() === year,
        );

        const buckets = new Map<
          number,
          {
            count: number;
            protein: number;
            carbs: number;
            fat: number;
            calories: number;
          }
        >();
        for (const e of entries) {
          const d = new Date(e.timestamp);
          const mth = d.getMonth();
          const totals = e.nutrition?.total || {};
          const b = buckets.get(mth) || {
            count: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            calories: 0,
          };
          b.count += 1;
          b.protein += totals.protein || 0;
          b.carbs += totals.carbs || 0;
          b.fat += totals.fat || 0;
          b.calories += totals.calories || 0;
          buckets.set(mth, b);
        }

        const months = Array.from(buckets.keys()).sort((a, b) => a - b);
        const labels = months.map((m) => monthNames[m]);
        const proteinData = months.map(
          (m) =>
            Math.round((buckets.get(m)!.protein / buckets.get(m)!.count) * 10) /
            10,
        );
        const carbsData = months.map(
          (m) =>
            Math.round((buckets.get(m)!.carbs / buckets.get(m)!.count) * 10) /
            10,
        );
        const fatData = months.map(
          (m) =>
            Math.round((buckets.get(m)!.fat / buckets.get(m)!.count) * 10) / 10,
        );
        const caloriesData = months.map((m) =>
          Math.round(buckets.get(m)!.calories / buckets.get(m)!.count),
        );

        const configuration: any = {
          type: "bar",
          data: {
            labels,
            datasets: [
              {
                type: "line",
                label: "Калории (ккал)",
                data: caloriesData,
                borderColor: COLORS.calories,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                borderWidth: 3,
                fill: true,
                yAxisID: "y1",
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: COLORS.calories,
                pointBorderColor: "#fff",
                pointBorderWidth: 2,
              },
              {
                type: "bar",
                label: "Белки (г)",
                data: proteinData,
                backgroundColor: COLORS.protein,
                borderRadius: 6,
                yAxisID: "y",
              },
              {
                type: "bar",
                label: "Углеводы (г)",
                data: carbsData,
                backgroundColor: COLORS.carbs,
                borderRadius: 6,
                yAxisID: "y",
              },
              {
                type: "bar",
                label: "Жиры (г)",
                data: fatData,
                backgroundColor: COLORS.fat,
                borderRadius: 6,
                yAxisID: "y",
              },
            ],
          },
          options: {
            responsive: false,
            plugins: {
              legend: { position: "top" },
              title: { display: true, text: `Годовая статистика ${year}` },
            },
            scales: {
              x: { grid: { display: false } },
              y: {
                type: "linear",
                display: true,
                position: "left",
                title: { display: true, text: "Макронутриенты (г)" },
              },
              y1: {
                type: "linear",
                display: true,
                position: "right",
                title: { display: true, text: "Калории (ккал)" },
                grid: { drawOnChartArea: false },
              },
            },
          },
        };

        const image = await chartJSNodeCanvas.renderToBuffer(configuration);
        await ctx.replyWithPhoto(
          { source: image },
          {
            caption: `📊 Статистика за ${year} год: среднее значение по месяцам — усреднённые данные каждого месяца на основе всех дней.`,
          },
        );
        return;
      }

      if (mode === "month") {
        const year =
          userState?.historyFlow?.selectedYear ||
          new Date(latestEntry.timestamp).getFullYear();
        const month =
          (userState?.historyFlow?.selectedMonth ||
            new Date(latestEntry.timestamp).getMonth() + 1) - 1; // 0-based
        const entries = historyEntries.filter((e: any) => {
          const d = new Date(e.timestamp);
          return d.getFullYear() === year && d.getMonth() === month;
        });

        if (entries.length === 0) {
          await ctx.reply("Нет записей за выбранный месяц");
          return;
        }

        const daysInMonth = getDaysInMonth(year, month);
        const buckets = new Map<
          number,
          {
            count: number;
            protein: number;
            carbs: number;
            fat: number;
            calories: number;
          }
        >();
        for (const e of entries) {
          const d = new Date(e.timestamp);
          const day = d.getDate();
          const bucketIndex = Math.min(
            4,
            Math.max(1, Math.ceil((day / daysInMonth) * 4)),
          );
          const totals = e.nutrition?.total || {};
          const b = buckets.get(bucketIndex) || {
            count: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            calories: 0,
          };
          b.count += 1;
          b.protein += totals.protein || 0;
          b.carbs += totals.carbs || 0;
          b.fat += totals.fat || 0;
          b.calories += totals.calories || 0;
          buckets.set(bucketIndex, b);
        }

        const indices = Array.from(buckets.keys()).sort((a, b) => a - b);
        const labels = indices.map((i) => `Неделя ${i}`);
        const proteinData = indices.map(
          (i) =>
            Math.round((buckets.get(i)!.protein / buckets.get(i)!.count) * 10) /
            10,
        );
        const carbsData = indices.map(
          (i) =>
            Math.round((buckets.get(i)!.carbs / buckets.get(i)!.count) * 10) /
            10,
        );
        const fatData = indices.map(
          (i) =>
            Math.round((buckets.get(i)!.fat / buckets.get(i)!.count) * 10) / 10,
        );
        const caloriesData = indices.map((i) =>
          Math.round(buckets.get(i)!.calories / buckets.get(i)!.count),
        );

        const configuration: any = {
          type: "bar",
          data: {
            labels,
            datasets: [
              {
                type: "line",
                label: "Калории (ккал)",
                data: caloriesData,
                borderColor: COLORS.calories,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                borderWidth: 3,
                fill: true,
                yAxisID: "y1",
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: COLORS.calories,
                pointBorderColor: "#fff",
                pointBorderWidth: 2,
              },
              {
                type: "bar",
                label: "Белки (г)",
                data: proteinData,
                backgroundColor: COLORS.protein,
                borderRadius: 6,
                yAxisID: "y",
              },
              {
                type: "bar",
                label: "Углеводы (г)",
                data: carbsData,
                backgroundColor: COLORS.carbs,
                borderRadius: 6,
                yAxisID: "y",
              },
              {
                type: "bar",
                label: "Жиры (г)",
                data: fatData,
                backgroundColor: COLORS.fat,
                borderRadius: 6,
                yAxisID: "y",
              },
            ],
          },
          options: {
            responsive: false,
            plugins: {
              legend: { position: "top" },
              title: {
                display: true,
                text: `Статистика за ${monthNames[month]} ${year}`,
              },
            },
            scales: {
              x: { grid: { display: false } },
              y: {
                type: "linear",
                display: true,
                position: "left",
                title: { display: true, text: "Макронутриенты (г)" },
              },
              y1: {
                type: "linear",
                display: true,
                position: "right",
                title: { display: true, text: "Калории (ккал)" },
                grid: { drawOnChartArea: false },
              },
            },
          },
        };

        const image = await chartJSNodeCanvas.renderToBuffer(configuration);
        await ctx.replyWithPhoto(
          { source: image },
          {
            caption: `📊 Статистика за ${monthNames[month]} ${year}: среднее значение по неделям — усреднённые данные каждой недели внутри месяца.`,
          },
        );
        return;
      }

      if (mode === "week") {
        // Определяем референсную дату: либо выбранную в состоянии, либо последнюю запись
        let refDate =
          userState?.historyFlow?.selectedYear &&
          userState.historyFlow.selectedMonth &&
          userState.historyFlow.selectedDay
            ? new Date(
                `${userState.historyFlow.selectedYear}-${String(userState.historyFlow.selectedMonth).padStart(2, "0")}-${String(userState.historyFlow.selectedDay).padStart(2, "0")}`,
              )
            : new Date(latestEntry.timestamp);

        // Начало недели — понедельник
        const dayOfWeek = (refDate.getDay() + 6) % 7; // 0=Mon
        const weekStart = new Date(refDate);
        weekStart.setDate(refDate.getDate() - dayOfWeek);
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);

        const entries = historyEntries.filter((e: any) => {
          const d = new Date(e.timestamp);
          return d >= weekStart && d < weekEnd;
        });

        if (entries.length === 0) {
          await ctx.reply("Нет записей за выбранную неделю");
          return;
        }

        const buckets = new Map<
          string,
          {
            count: number;
            protein: number;
            carbs: number;
            fat: number;
            calories: number;
          }
        >();
        for (let i = 0; i < 7; i++) {
          const d = new Date(weekStart);
          d.setDate(weekStart.getDate() + i);
          const key = d.toISOString().slice(0, 10);
          buckets.set(key, {
            count: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            calories: 0,
          });
        }

        for (const e of entries) {
          const d = new Date(e.timestamp);
          const key = d.toISOString().slice(0, 10);
          const totals = e.nutrition?.total || {};
          const b = buckets.get(key) || {
            count: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            calories: 0,
          };
          b.count += 1;
          b.protein += totals.protein || 0;
          b.carbs += totals.carbs || 0;
          b.fat += totals.fat || 0;
          b.calories += totals.calories || 0;
          buckets.set(key, b);
        }

        const keys = Array.from(buckets.keys()).filter(
          (k) => buckets.get(k)!.count > 0,
        );
        const labels = keys.map((k) => {
          const d = new Date(k);
          return d.toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
          });
        });
        const proteinData = keys.map(
          (k) =>
            Math.round((buckets.get(k)!.protein / buckets.get(k)!.count) * 10) /
            10,
        );
        const carbsData = keys.map(
          (k) =>
            Math.round((buckets.get(k)!.carbs / buckets.get(k)!.count) * 10) /
            10,
        );
        const fatData = keys.map(
          (k) =>
            Math.round((buckets.get(k)!.fat / buckets.get(k)!.count) * 10) / 10,
        );
        const caloriesData = keys.map((k) =>
          Math.round(buckets.get(k)!.calories / buckets.get(k)!.count),
        );

        const configuration: any = {
          type: "bar",
          data: {
            labels,
            datasets: [
              {
                type: "line",
                label: "Калории (ккал)",
                data: caloriesData,
                borderColor: COLORS.calories,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                borderWidth: 3,
                fill: true,
                yAxisID: "y1",
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: COLORS.calories,
                pointBorderColor: "#fff",
                pointBorderWidth: 2,
              },
              {
                type: "bar",
                label: "Белки (г)",
                data: proteinData,
                backgroundColor: COLORS.protein,
                borderRadius: 6,
                yAxisID: "y",
              },
              {
                type: "bar",
                label: "Углеводы (г)",
                data: carbsData,
                backgroundColor: COLORS.carbs,
                borderRadius: 6,
                yAxisID: "y",
              },
              {
                type: "bar",
                label: "Жиры (г)",
                data: fatData,
                backgroundColor: COLORS.fat,
                borderRadius: 6,
                yAxisID: "y",
              },
            ],
          },
          options: {
            responsive: false,
            plugins: {
              legend: { position: "top" },
              title: {
                display: true,
                text: `Неделя ${weekStart.toLocaleDateString("ru-RU")}`,
              },
            },
            scales: {
              x: { grid: { display: false } },
              y: {
                type: "linear",
                display: true,
                position: "left",
                title: { display: true, text: "Макронутриенты (г)" },
              },
              y1: {
                type: "linear",
                display: true,
                position: "right",
                title: { display: true, text: "Калории (ккал)" },
                grid: { drawOnChartArea: false },
              },
            },
          },
        };

        const image = await chartJSNodeCanvas.renderToBuffer(configuration);
        await ctx.replyWithPhoto(
          { source: image },
          {
            caption: `📊 Статистика за неделю, начиная ${weekStart.toLocaleDateString("ru-RU")}: показывает усреднённые значения по каждому дню недели на основе записей.`,
          },
        );
        return;
      }

      // day
      // Определяем день: из состояния или по последней записи
      const dayRef =
        userState?.historyFlow?.selectedYear &&
        userState.historyFlow.selectedMonth &&
        userState.historyFlow.selectedDay
          ? new Date(
              `${userState.historyFlow.selectedYear}-${String(userState.historyFlow.selectedMonth).padStart(2, "0")}-${String(userState.historyFlow.selectedDay).padStart(2, "0")}`,
            )
          : new Date(latestEntry.timestamp);

      const y = dayRef.getFullYear();
      const monthIdx = dayRef.getMonth();
      const dNum = dayRef.getDate();
      const entriesForDay = historyEntries.filter((e: any) => {
        const d = new Date(e.timestamp);
        return (
          d.getFullYear() === y &&
          d.getMonth() === monthIdx &&
          d.getDate() === dNum
        );
      });

      if (entriesForDay.length === 0) {
        await ctx.reply("Нет записей за выбранный день");
        return;
      }

      const sorted = [...entriesForDay].sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      );
      const labels = sorted.map((e: any) => {
        const t = new Date(e.timestamp).toLocaleTimeString("ru-RU", {
          hour: "2-digit",
          minute: "2-digit",
        });
        return `${e.mealName} (${t})`;
      });
      const proteinData = sorted.map(
        (e: any) => e.nutrition?.total?.protein || 0,
      );
      const carbsData = sorted.map((e: any) => e.nutrition?.total?.carbs || 0);
      const fatData = sorted.map((e: any) => e.nutrition?.total?.fat || 0);
      const caloriesData = sorted.map(
        (e: any) => e.nutrition?.total?.calories || 0,
      );

      const configuration: any = {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              type: "line",
              label: "Калории (ккал)",
              data: caloriesData,
              borderColor: COLORS.calories,
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              borderWidth: 3,
              fill: true,
              yAxisID: "y1",
              tension: 0.4,
              pointRadius: 5,
              pointBackgroundColor: COLORS.calories,
              pointBorderColor: "#fff",
              pointBorderWidth: 2,
            },
            {
              type: "bar",
              label: "Белки (г)",
              data: proteinData,
              backgroundColor: COLORS.protein,
              borderRadius: 6,
              yAxisID: "y",
            },
            {
              type: "bar",
              label: "Углеводы (г)",
              data: carbsData,
              backgroundColor: COLORS.carbs,
              borderRadius: 6,
              yAxisID: "y",
            },
            {
              type: "bar",
              label: "Жиры (г)",
              data: fatData,
              backgroundColor: COLORS.fat,
              borderRadius: 6,
              yAxisID: "y",
            },
          ],
        },
        options: {
          responsive: false,
          plugins: {
            legend: { position: "top" },
            title: {
              display: true,
              text: `Статистика за ${dNum} ${monthNames[monthIdx]} ${y}`,
            },
          },
          scales: {
            x: { grid: { display: false } },
            y: {
              type: "linear",
              display: true,
              position: "left",
              title: { display: true, text: "Макронутриенты (г)" },
            },
            y1: {
              type: "linear",
              display: true,
              position: "right",
              title: { display: true, text: "Калории (ккал)" },
              grid: { drawOnChartArea: false },
            },
          },
        },
      };

      const image = await chartJSNodeCanvas.renderToBuffer(configuration);
      await ctx.replyWithPhoto(
        { source: image },
        {
          caption: `📊 Статистика за ${dNum} ${monthNames[monthIdx]} ${y}: данные по приёмам пищи и их нутриентам за выбранный день.`,
        },
      );
    } catch (error) {
      this.logger.error("Error rendering chart:", error);
      await ctx.reply(
        "❌ Ошибка при формировании графика. Пожалуйста, попробуйте ещё раз.",
      );
    }
  }

  async handleBackToMonth(ctx: any) {
    try {
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState?.historyFlow || !userState.historyFlow.availableMonths) {
        await ctx.answerCbQuery("Ошибка: состояние истории потеряно");
        return;
      }

      userState.historyFlow.step = "selectingMonth";
      delete userState.historyFlow.selectedMonth;
      delete userState.historyFlow.availableDays;
      this.stateManager.setUserState(ctx.from.id, userState);

      const showBack = userState.historyFlow.startingStep === "selectingYear";

      await ctx.editMessageText("Выберите месяц:");
      await ctx.editMessageReplyMarkup(
        this.keyboard.getMonthSelectKeyboard(
          userState.historyFlow.availableMonths,
          showBack,
        ).reply_markup,
      );
      await ctx.answerCbQuery();
    } catch (error) {
      this.logger.error("Error handling back to month:", error);
      await ctx.answerCbQuery("Ошибка при возврате к выбору месяца");
    }
  }

  async handleBackToYear(ctx: any) {
    try {
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState?.historyFlow || !userState.historyFlow.availableYears) {
        await ctx.answerCbQuery("Ошибка: состояние истории потеряно");
        return;
      }

      if (userState.historyFlow.startingStep !== "selectingYear") {
        await ctx.answerCbQuery("Ошибка: не можно вернуться на шаг года");
        return;
      }

      userState.historyFlow.step = "selectingYear";
      delete userState.historyFlow.selectedMonth;
      delete userState.historyFlow.availableMonths;
      delete userState.historyFlow.availableDays;
      this.stateManager.setUserState(ctx.from.id, userState);

      await ctx.editMessageText("Выберите год:");
      await ctx.editMessageReplyMarkup(
        this.keyboard.getYearSelectKeyboard(
          userState.historyFlow.availableYears,
          false,
        ).reply_markup,
      );
      await ctx.answerCbQuery();
    } catch (error) {
      this.logger.error("Error handling back to year:", error);
      await ctx.answerCbQuery("Ошибка при возврате к выбору года");
    }
  }

  async handleViewMonths(ctx: any) {
    try {
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState?.historyFlow || !userState.historyFlow.availableMonths) {
        await ctx.answerCbQuery("Ошибка: состояние истории потеряно");
        return;
      }

      userState.historyFlow.step = "selectingMonth";
      this.stateManager.setUserState(ctx.from.id, userState);

      const monthNames = [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
      ];

      const headerText = `📅 ${userState.historyFlow.selectedYear}\n\nВыберите месяц:`;

      await ctx.editMessageText(headerText);
      await ctx.editMessageReplyMarkup(
        this.keyboard.getMonthSelectKeyboard(
          userState.historyFlow.availableMonths,
          true,
        ).reply_markup,
      );
      await ctx.answerCbQuery();
    } catch (error) {
      this.logger.error("Error viewing months:", error);
      await ctx.answerCbQuery("Ошибка при просмотре месяцев");
    }
  }

  async handleViewYears(ctx: any) {
    try {
      const userState = this.stateManager.getUserState(ctx.from.id);

      if (!userState?.historyFlow || !userState.historyFlow.availableYears) {
        await ctx.answerCbQuery("Ошибка: состояние истории потеряно");
        return;
      }

      userState.historyFlow.step = "selectingYear";
      this.stateManager.setUserState(ctx.from.id, userState);

      const headerText = "📅 Выберите год:";

      await ctx.editMessageText(headerText);
      await ctx.editMessageReplyMarkup(
        this.keyboard.getYearSelectKeyboard(
          userState.historyFlow.availableYears,
          false,
        ).reply_markup,
      );
      await ctx.answerCbQuery();
    } catch (error) {
      this.logger.error("Error viewing years:", error);
      await ctx.answerCbQuery("Ошибка при просмотре лет");
    }
  }

  async handleRemoveEntry(ctx: any) {
    try {
      const match = ctx.match[0].match(/remove_history_(.+)/);
      if (!match) return;

      const entryId = parseInt(match[1]);
      const telegramId = ctx.from.id.toString();

      await this.apiClient.deleteHistoryEntry(telegramId, entryId);

      await ctx.deleteMessage();
      await ctx.answerCbQuery("✅ Запись удалена");
    } catch (error) {
      this.logger.error("Error removing entry:", error);
      await ctx.answerCbQuery("❌ Ошибка при удалении записи");
    }
  }
}
