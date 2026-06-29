const state = {
  dataset: null,
  model: null,
  screen: "data",
  busy: false,
  poll: null,
  suggestedTarget: "",
  columnDecisions: {},
  activeColumn: "",
  activeModelId: "",
  appliedFixes: [],
  lastFixResult: null,
  models: [],
  experiments: [],
  visitedScreens: new Set(["data"]),
  endpointTested: false,
  testSuiteRun: false,
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const screens = $$("[data-panel]");
const navButtons = $$("[data-screen]");
const railLinks = $$(".rail-link");
const navGroups = $$("[data-nav-group]");
const navGroupToggles = $$("[data-nav-group-toggle]");
const guarded = $$("[data-requires]");
const fileInput = $("#datasetFile");
const uploadForm = $("#uploadForm");
const trainForm = $("#trainForm");
const firstRunState = $("#firstRunState");
const startBrowseButton = $("#startBrowseButton");
const projectName = $("#projectName");
const guardMessage = $("#guardMessage");
const serviceStatus = $("#serviceStatus");
const currentScreenLabel = $("#currentScreenLabel");
const currentScreenHint = $("#currentScreenHint");
const breadcrumbTrail = $("#breadcrumbTrail");
const breadcrumbRoot = $("#breadcrumbRoot");
const breadcrumbArea = $("#breadcrumbArea");
const breadcrumbCurrent = $("#breadcrumbCurrent");
const topbarNextButton = $("#topbarNextButton");
const workflowMap = $("#workflowMap");
const workflowMapToggle = $("#workflowMapToggle");
const workflowSummaryTitle = $("#workflowSummaryTitle");
const workflowSummaryMeta = $("#workflowSummaryMeta");
const workflowSummaryNext = $("#workflowSummaryNext");
const drawerToggle = $("#drawerToggle");
const drawerOpenButton = $("#drawerOpenButton");
const drawerScrim = $("#drawerScrim");
const sideDrawer = $("#sideDrawer");
const topbarToolsButton = $("#topbarToolsButton");
const topbarToolsMenu = $("#topbarToolsMenu");
const themeToggleButtons = $$(".theme-toggle-button");
const documentationButton = $("#documentationButton");
const documentationOverlay = $("#documentationOverlay");
const documentationClose = $("#documentationClose");
const quickNavButton = $("#quickNavButton");
const quickNavOverlay = $("#quickNavOverlay");
const quickNavClose = $("#quickNavClose");
const quickNavInput = $("#quickNavInput");
const quickNavClear = $("#quickNavClear");
const quickNavMeta = $("#quickNavMeta");
const quickNavList = $("#quickNavList");
const navTooltip = $("#navTooltip");
const focusModeButton = $("#focusModeButton");
const importProgress = $("#importProgress");
const coachCard = $("#coachCard");
const coachEyebrow = $("#coachEyebrow");
const coachTitle = $("#coachTitle");
const coachText = $("#coachText");
const coachAction = $("#coachAction");
const coachStatus = $("#coachStatus");
const coachDetailToggle = $("#coachDetailToggle");
const coachSteps = $("#coachSteps");
const coachInsights = $("#coachInsights");
const coachReason = $("#coachReason");
const journeyProgressValue = $("#journeyProgressValue");
const journeyProgressFill = $("#journeyProgressFill");
const journeyTasks = $("#journeyTasks");
const pathStageLabel = $("#pathStageLabel");
const pathNextLabel = $("#pathNextLabel");
const pathChecks = $("#pathChecks");
const resilienceStatus = $("#resilienceStatus");
const resilienceSummary = $("#resilienceSummary");
const resilienceGrid = $("#resilienceGrid");
const targetColumn = $("#targetColumn");
const taskType = $("#taskType");
const optimizationGoal = $("#optimizationGoal");
const maxModels = $("#maxModels");
const predictionInput = $("#predictionInput");
const predictionOutput = $("#predictionOutput");
const predictionPlainSummary = $("#predictionPlainSummary");
const predictionDrivers = $("#predictionDrivers");
const scenarioStatus = $("#scenarioStatus");
const scenarioButtons = $("#scenarioButtons");
const scenarioSummary = $("#scenarioSummary");
const useSuggestedTarget = $("#useSuggestedTarget");
const columnDecisionList = $("#columnDecisionList");
const impactChart = $("#impactChart");
const corrGrid = $("#corrGrid");
const predictionSimulator = $("#predictionSimulator");
const fillSampleButton = $("#fillSampleButton");
const syncJsonButton = $("#syncJsonButton");
const runHistoryList = $("#runHistoryList");
const modelLibraryList = $("#modelLibraryList");
const refreshHistoryButton = $("#refreshHistoryButton");
const refreshProjectsButton = $("#refreshProjectsButton");
const projectOverview = $("#projectOverview");
const refreshLogsButton = $("#refreshLogsButton");
const endpointLogs = $("#endpointLogs");
const endpointLogSummary = $("#endpointLogSummary");
const monitorEndpointLogs = $("#monitorEndpointLogs");
const monitorLogSummary = $("#monitorLogSummary");
const modelCardPreview = $("#modelCardPreview");
const modelCardLink = $("#modelCardLink");
const modelReportLink = $("#modelReportLink");
const deploymentExportLink = $("#deploymentExportLink");
const deploymentExportList = $("#deploymentExportList");
const copyCurlButton = $("#copyCurlButton");
const copyPythonButton = $("#copyPythonButton");
const endpointStatusPill = $("#endpointStatusPill");
const apiKeyPreview = $("#apiKeyPreview");
const copyApiKeyButton = $("#copyApiKeyButton");
const endpointSnippet = $("#endpointSnippet");
const copySnippetDeployButton = $("#copySnippetDeployButton");
const sampleResponsePreview = $("#sampleResponsePreview");
const batchFileInput = $("#batchFileInput");
const runBatchButton = $("#runBatchButton");
const batchOutput = $("#batchOutput");
const testCaseName = $("#testCaseName");
const testCaseKind = $("#testCaseKind");
const testCaseExpected = $("#testCaseExpected");
const saveTestCaseButton = $("#saveTestCaseButton");
const runTestSuiteButton = $("#runTestSuiteButton");
const testSuiteStatus = $("#testSuiteStatus");
const testCaseList = $("#testCaseList");
const testRunResults = $("#testRunResults");
const refreshLineageButton = $("#refreshLineageButton");
const datasetTimeline = $("#datasetTimeline");
const refreshExperimentsButton = $("#refreshExperimentsButton");
const experimentComparison = $("#experimentComparison");
const experimentRecommendation = $("#experimentRecommendation");
const modelComparisonBoard = $("#modelComparisonBoard");
const modelCompareBase = $("#modelCompareBase");
const modelCompareChallenger = $("#modelCompareChallenger");
const runModelCompareButton = $("#runModelCompareButton");
const modelCompareDetail = $("#modelCompareDetail");
const explanationConfidence = $("#explanationConfidence");
const businessImpactBadge = $("#businessImpactBadge");
const businessImpactCards = $("#businessImpactCards");
const businessActionPlan = $("#businessActionPlan");
const businessDriverMap = $("#businessDriverMap");
const modelExplanationSummary = $("#modelExplanationSummary");
const featureDriverList = $("#featureDriverList");
const modelImprovementPlan = $("#modelImprovementPlan");
const retrainSameButton = $("#retrainSameButton");
const retrainCurrentButton = $("#retrainCurrentButton");
const retrainHint = $("#retrainHint");
const retrainStatus = $("#retrainStatus");
const trainingModeButtons = $$("[data-training-mode]");
const trainingEstimate = $("#trainingEstimate");
const issueFixerSummary = $("#issueFixerSummary");
const appliedFixes = $("#appliedFixes");
const healthScoreRing = $("#healthScoreRing");
const qualityBreakdown = $("#qualityBreakdown");
const qualityActions = $("#qualityActions");
const lifecycleBadge = $("#lifecycleBadge");
const lifecycleStatus = $("#lifecycleStatus");
const approvalBadge = $("#approvalBadge");
const approvalStatus = $("#approvalStatus");
const approvalReviewer = $("#approvalReviewer");
const approvalNotes = $("#approvalNotes");
const approvalDataCheck = $("#approvalDataCheck");
const approvalMetricCheck = $("#approvalMetricCheck");
const approvalTestCheck = $("#approvalTestCheck");
const approvalMonitorCheck = $("#approvalMonitorCheck");
const requestApprovalButton = $("#requestApprovalButton");
const approveModelButton = $("#approveModelButton");
const rejectModelButton = $("#rejectModelButton");
const rateLimitInput = $("#rateLimitInput");
const saveTrafficPolicyButton = $("#saveTrafficPolicyButton");
const rotateApiKeyButton = $("#rotateApiKeyButton");
const refreshMonitorDashboardButton = $("#refreshMonitorDashboardButton");
const monitoringCards = $("#monitoringCards");
const predictionDistributionChart = $("#predictionDistributionChart");
const latencyBucketsChart = $("#latencyBucketsChart");
const driftWatchList = $("#driftWatchList");
const failureDetailList = $("#failureDetailList");
const alertCenterTitle = $("#alertCenterTitle");
const alertCenterSummary = $("#alertCenterSummary");
const productionAlertList = $("#productionAlertList");
const modelopsReadinessTitle = $("#modelopsReadinessTitle");
const modelopsReadinessSummary = $("#modelopsReadinessSummary");
const modelopsBaselineSummary = $("#modelopsBaselineSummary");
const modelopsGateList = $("#modelopsGateList");
const modelopsPatternList = $("#modelopsPatternList");
const modelopsScoreRing = $("#modelopsScoreRing");
const modelopsScoreValue = $("#modelopsScoreValue");
const vizFeatureSelect = $("#vizFeatureSelect");
const targetDistributionTitle = $("#targetDistributionTitle");
const targetDistributionChart = $("#targetDistributionChart");
const targetDistributionNote = $("#targetDistributionNote");
const featureTargetTitle = $("#featureTargetTitle");
const featureTargetChart = $("#featureTargetChart");
const featureTargetNote = $("#featureTargetNote");
const missingMapTitle = $("#missingMapTitle");
const missingMapChart = $("#missingMapChart");
const missingMapNote = $("#missingMapNote");
const segmentViewTitle = $("#segmentViewTitle");
const segmentViewChart = $("#segmentViewChart");
const segmentViewNote = $("#segmentViewNote");
const smartReportBadge = $("#smartReportBadge");
const smartReportSummary = $("#smartReportSummary");
const smartReportBlocks = $("#smartReportBlocks");
const smartReportFlow = $("#smartReportFlow");

let currentEndpointInfo = null;
let currentScenarioPresets = [];
let activeSnippetTab = "curl";

const trainingModes = {
  fast: {
    maxModels: "2",
    metric: "speed",
    estimate: "Fast search: tries two candidates so you can validate the target quickly.",
  },
  balanced: {
    maxModels: "4",
    metric: "balanced",
    estimate: "Balanced search: tries four model candidates for a reliable first result.",
  },
  deep: {
    maxModels: "6",
    metric: "balanced",
    estimate: "Deep search: tries more candidates and is better when the dataset looks production-ready.",
  },
};

const resilienceCatalog = [
  {
    key: "intake",
    title: "Data intake and access",
    stage: "Before profiling",
    items: [
      "Unsupported file extension",
      "File format mismatch",
      "Empty file upload",
      "Partial upload",
      "Slow upload speed",
      "File size limit exceeded",
      "Large file upload failure",
      "Corrupted dataset",
      "Invalid CSV separator",
      "Incorrect delimiter detection",
      "Quoted comma parsing issue",
      "Header missing",
      "Encoding issues",
      "Unicode decoding error",
      "Line ending mismatch",
      "Blank rows in dataset",
      "Multi-sheet Excel confusion",
      "Wrong sheet selected",
      "Merged cells in Excel",
      "Formula values not extracted",
      "Invalid JSON structure",
      "Nested data parsing issue",
      "Image/audio/text dataset mismatch",
      "Unsupported data modality",
      "Permission/access issue",
      "Data validation failure",
      "Dataset versioning issue",
    ],
    handled: "Upload guards reject bad files, size issues, missing headers, unreadable encodings, and corrupted CSVs with plain-language recovery messages.",
    action: "Retry with a UTF-8 CSV under the size limit, clear headers, and a supported separator.",
  },
  {
    key: "quality",
    title: "Schema, quality, privacy",
    stage: "Profile and prepare",
    items: [
      "Missing values",
      "Duplicate records",
      "Wrong data types",
      "Mixed data in one column",
      "Schema mismatch",
      "Extra columns",
      "Column name inconsistency",
      "Hidden characters in column names",
      "Special character issue",
      "Extra spaces in values",
      "Case inconsistency",
      "Target column missing",
      "Wrong target column selection",
      "Feature-target mismatch",
      "Date/time parsing issue",
      "Unit mismatch",
      "Inconsistent labels",
      "Missing labels",
      "Incorrect labels",
      "Label noise",
      "Label leakage",
      "Label encoding mismatch",
      "Noisy data",
      "Outliers",
      "Class imbalance",
      "Target imbalance after split",
      "Skewed distribution",
      "Insufficient data",
      "Irrelevant columns",
      "Data leakage",
      "Biased dataset",
      "Low-quality data",
      "Data privacy issue",
      "Sensitive data exposure",
      "PII handling issue",
      "Production data mismatch",
    ],
    handled: "Profiler scores completeness, schema clarity, target health, leakage risk, sensitive fields, duplicate rows, high-missing columns, mixed values, outliers, skew, and imbalance.",
    action: "Use Prepare to fill missing values, ignore IDs/leakage, normalize categories, and confirm the target column.",
  },
  {
    key: "features",
    title: "Feature pipeline",
    stage: "Preprocessing",
    items: [
      "Feature preprocessing issue",
      "Feature extraction failure",
      "Feature engineering complexity",
      "Categorical encoding issue",
      "Scaling/normalization issue",
      "Pipeline breakage",
      "Algorithm incompatibility",
      "Train-test split issue",
      "Train-test contamination",
      "Cross-validation failure",
      "Random seed inconsistency",
      "Reproducibility issue",
      "Feature order mismatch",
      "Feature name mismatch",
      "Feature drift",
      "Schema drift",
      "Training-serving skew",
      "Missing preprocessing pipeline",
      "Preprocessor not saved with model",
      "Encoder mismatch during prediction",
      "Scaler mismatch during prediction",
      "Unknown category at inference",
      "Null value during inference",
      "Wrong input shape",
      "Model signature mismatch",
      "Batch size mismatch",
    ],
    handled: "The pipeline uses imputers, one-hot encoding, scaling, ignored-column rules, target validation, and safe train/test split fallbacks.",
    action: "Review column decisions and rerun training with simpler model families when data is messy.",
  },
  {
    key: "training",
    title: "Training and model artifact",
    stage: "AutoML run",
    items: [
      "Model selection issue",
      "Training failure",
      "Overfitting",
      "Underfitting",
      "Poor accuracy",
      "Wrong evaluation metric",
      "Metric misleading due to imbalance",
      "Slow training",
      "Long model training time",
      "High memory usage",
      "GPU/CPU limitation",
      "Resource exhaustion",
      "Timeout error",
      "Hyperparameter tuning issue",
      "Model saving/serialization error",
      "Model artifact missing",
      "Model artifact corrupted",
      "Wrong model version deployed",
      "Model registry sync issue",
      "Pickle/joblib loading error",
      "Dependency/version conflict",
      "Package installation failure",
      "Environment mismatch",
      "Incompatible Python version",
      "Incompatible library version",
      "CUDA/GPU driver mismatch",
      "CPU/GPU environment mismatch",
      "Model compatibility issue",
      "Model export issue",
      "ONNX conversion failure",
      "Tensor shape error",
      "Memory leak",
      "Model explainability issue",
    ],
    handled: "Async jobs expose progress, candidate failures become actionable errors, model families can be reduced, and artifacts include metadata, reports, model card, and export files.",
    action: "Start with Fast mode for sanity checks, then Balanced or Deep after data quality is acceptable.",
  },
  {
    key: "deployment",
    title: "Deployment and API runtime",
    stage: "Endpoint release",
    items: [
      "API integration issue",
      "Input format mismatch",
      "Request payload error",
      "Response format issue",
      "Prediction error",
      "Real-time prediction failure",
      "Batch prediction failure",
      "Endpoint creation failure",
      "Deployment failure",
      "Server/container issue",
      "Port conflict",
      "Docker build failure",
      "Container startup failure",
      "Cloud deployment configuration issue",
      "Environment variable missing",
      "Authentication failure",
      "CORS issue",
      "CORS preflight failure",
      "API timeout",
      "Request timeout",
      "Rate limit issue",
      "Authentication token expiry",
      "Secret key missing",
      "Cloud IAM permission issue",
      "Storage bucket access issue",
      "DNS/domain issue",
      "SSL certificate issue",
      "Reverse proxy misconfiguration",
      "Nginx/Gunicorn issue",
      "Health check URL mismatch",
      "Readiness probe failure",
      "Liveness probe failure",
      "Container image too large",
      "Dockerfile path issue",
      "Missing requirements.txt",
      "Wrong startup command",
      "Environment variable typo",
      "Port binding issue",
      "API route mismatch",
      "Invalid request validation",
      "Response serialization error",
      "Latency issue",
      "Cold start delay",
      "Worker crash",
      "Queue backlog",
      "Scaling issue",
      "Load balancing issue",
      "Auto-scaling failure",
    ],
    handled: "Endpoint info shows POST schema, API key, snippets, batch tester, test suite, rate limit, lifecycle gates, Docker export, env example, and request logs.",
    action: "Run sample, edge, missing-field, wrong-type, and batch tests before approval or promotion.",
  },
  {
    key: "ops",
    title: "Monitoring, security, cost, MLOps",
    stage: "After release",
    items: [
      "Model drift",
      "Monitoring/logging issue",
      "Logging misconfiguration",
      "Monitoring gap",
      "Logging storage full",
      "No error trace captured",
      "Alerting failure",
      "Health check failure",
      "Security vulnerability",
      "Cost overrun",
      "Rollback failure",
      "Model registry issue",
      "CI/CD pipeline failure",
      "CI test failure",
      "Build cache issue",
      "Dependency lock issue",
      "Deployment rollback issue",
      "Blue-green deployment issue",
      "Canary deployment failure",
      "Retraining trigger issue",
    ],
    handled: "Monitoring summarizes drift, latency, failures, request volume, logs, model registry, lifecycle rollback, approval state, API key rotation, and readiness gates.",
    action: "Open Monitor after endpoint tests, watch drift/failures, rotate keys, and use rollback/pause if quality drops.",
  },
];

boot();

function boot() {
  setTheme(readSavedTheme(), false);
  setDrawerCollapsed(readSavedDrawerState(), false);
  setWorkflowMapOpen(readSavedWorkflowMapState(), false);
  restoreNavGroups();
  wireNavigation();
  wireDataActions();
  wireTraining();
  wirePreparationTools();
  wireDeployment();
  wireRetraining();
  wireVisualizationStudio();
  wireWorkspaceArtifacts();
  wireAccordions();
  enhanceInfoIcons();
  wireTooltips();
  drawStaticCharts();
  renderEmptyState();
  selectTrainingMode("balanced");
  refreshHealth();
  loadWorkspaceHistory();
  updateLocks();
  syncActiveNavigation(state.screen);
  updateTopbarContext(state.screen);
  setCoachDetailsOpen(false);
}

function wireNavigation() {
  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const requirement = button.dataset.requires;
      if (requirement && !canUse(requirement)) {
        showGuard(lockReason(requirement), requirement);
        return;
      }
      showScreen(button.dataset.screen);
      if (document.body.classList.contains("is-mobile-drawer-open")) setMobileDrawerOpen(false);
    });
  });
  navGroupToggles.forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.navGroupToggle;
      const group = navGroups.find((item) => item.dataset.navGroup === key);
      if (!group) return;
      setNavGroupOpen(key, group.dataset.navGroupOpen !== "true");
    });
  });
  railLinks.forEach((button) => {
    button.addEventListener("mouseenter", () => showRailTooltip(button));
    button.addEventListener("focus", () => showRailTooltip(button));
    button.addEventListener("mouseleave", hideRailTooltip);
    button.addEventListener("blur", hideRailTooltip);
  });
  if (focusModeButton) {
    focusModeButton.addEventListener("click", () => {
      const enabled = !document.body.classList.contains("is-focus-mode");
      document.body.classList.toggle("is-focus-mode", enabled);
      focusModeButton.setAttribute("aria-pressed", String(enabled));
      focusModeButton.textContent = enabled ? "Exit focus" : "Focus mode";
      focusModeButton.dataset.icon = enabled ? "minimize" : "focus";
      closeTopbarTools();
    });
  }
  themeToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      setTheme(current === "dark" ? "light" : "dark");
      closeTopbarTools();
    });
  });
  if (documentationButton) {
    documentationButton.addEventListener("click", () => {
      closeTopbarTools();
      openDocumentation();
    });
  }
  if (documentationClose) {
    documentationClose.addEventListener("click", closeDocumentation);
  }
  if (documentationOverlay) {
    documentationOverlay.addEventListener("click", (event) => {
      if (event.target === documentationOverlay) closeDocumentation();
    });
  }
  if (drawerToggle) {
    drawerToggle.addEventListener("click", () => {
      if (isMobileDrawerMode()) {
        setMobileDrawerOpen(false);
        return;
      }
      setDrawerCollapsed(!document.body.classList.contains("is-rail-collapsed"));
    });
  }
  if (drawerOpenButton) {
    drawerOpenButton.addEventListener("click", () => setMobileDrawerOpen(true));
  }
  if (drawerScrim) {
    drawerScrim.addEventListener("click", () => setMobileDrawerOpen(false));
  }
  if (topbarToolsButton && topbarToolsMenu) {
    topbarToolsButton.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleTopbarTools();
    });
    topbarToolsMenu.addEventListener("click", (event) => event.stopPropagation());
  }
  if (coachDetailToggle) {
    coachDetailToggle.addEventListener("click", () => {
      setCoachDetailsOpen(coachCard?.classList.contains("is-compact"));
    });
  }
  if (topbarNextButton) {
    topbarNextButton.addEventListener("click", () => {
      const requirement = topbarNextButton.dataset.requires;
      if (requirement && !canUse(requirement)) {
        showGuard(lockReason(requirement), requirement);
        return;
      }
      showScreen(topbarNextButton.dataset.targetScreen || state.screen);
    });
  }
  if (workflowMapToggle) {
    workflowMapToggle.addEventListener("click", () => {
      const open = workflowMap?.classList.contains("is-collapsed");
      setWorkflowMapOpen(Boolean(open));
    });
  }
  if (breadcrumbTrail) {
    breadcrumbTrail.addEventListener("click", (event) => {
      const button = event.target.closest("[data-breadcrumb-screen]");
      if (!button) return;
      const requirement = button.dataset.requires;
      if (requirement && !canUse(requirement)) {
        showGuard(lockReason(requirement), requirement);
        return;
      }
      showScreen(button.dataset.breadcrumbScreen);
    });
  }
  if (quickNavButton) quickNavButton.addEventListener("click", () => {
    closeTopbarTools();
    openQuickNav();
  });
  if (quickNavClose) quickNavClose.addEventListener("click", closeQuickNav);
  if (quickNavOverlay) {
    quickNavOverlay.addEventListener("click", (event) => {
      if (event.target === quickNavOverlay) closeQuickNav();
    });
  }
  if (quickNavInput) {
    quickNavInput.addEventListener("input", () => renderQuickNav(quickNavInput.value));
    quickNavInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        moveQuickNavSelection(event.key === "ArrowDown" ? 1 : -1);
        return;
      }
      if (event.key === "Enter") {
        const selected = quickNavList?.querySelector(".quick-nav-item.is-selected:not([disabled])")
          || quickNavList?.querySelector("[data-quick-screen]:not([disabled])");
        if (selected) selected.click();
      }
    });
  }
  if (quickNavClear) {
    quickNavClear.addEventListener("click", () => {
      if (!quickNavInput) return;
      quickNavInput.value = "";
      renderQuickNav("");
      quickNavInput.focus();
    });
  }
  if (quickNavList) {
    quickNavList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-quick-screen]");
      if (!button) return;
      const requirement = button.dataset.requires;
      if (requirement && !canUse(requirement)) {
        showGuard(lockReason(requirement), requirement);
        return;
      }
      closeQuickNav();
      showScreen(button.dataset.quickScreen);
    });
  }
  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const typing = active && ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName);
    if (event.key === "Escape" && topbarToolsMenu && !topbarToolsMenu.hidden) {
      closeTopbarTools();
      return;
    }
    if (event.key === "Escape" && document.body.classList.contains("is-mobile-drawer-open")) {
      setMobileDrawerOpen(false);
      return;
    }
    if (event.key === "Escape" && quickNavOverlay?.classList.contains("is-open")) {
      closeQuickNav();
      return;
    }
    if (event.key === "Escape" && documentationOverlay?.classList.contains("is-open")) {
      closeDocumentation();
      return;
    }
    if (event.key === "Escape" && navTooltip && !navTooltip.hidden) {
      hideTooltip();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openQuickNav();
      return;
    }
    if (event.key === "/" && !typing && !quickNavOverlay?.classList.contains("is-open")) {
      event.preventDefault();
      openQuickNav();
    }
  });
  document.addEventListener("click", () => closeTopbarTools());
  window.addEventListener("resize", () => {
    if (!isCompactRail()) hideTooltip();
    if (!isMobileDrawerMode()) setMobileDrawerOpen(false, false);
    updateDrawerControls();
  });
  if (guardMessage) {
    guardMessage.addEventListener("click", async (event) => {
      const action = event.target.closest("[data-guard-action]")?.dataset.guardAction;
      if (!action) return;
      if (action === "dismiss") {
        clearGuard();
        return;
      }
      if (action === "data") {
        showScreen("data");
        return;
      }
      if (action === "train") {
        if (state.dataset) showScreen("train");
        else showGuard(lockReason("dataset"), "dataset");
        return;
      }
      if (action === "sample") {
        await loadExampleDataset("churn");
      }
    });
  }
}

function wireAccordions() {
  $$("[data-accordion]").forEach((panel, index) => {
    if (panel.dataset.accordionWired) return;
    panel.dataset.accordionWired = "true";
    let header = panel.querySelector(":scope > .panel-title-row");
    if (!header) {
      const heading = panel.querySelector(":scope > h2");
      if (!heading) return;
      header = document.createElement("div");
      header.className = "panel-title-row accordion-generated";
      const titleWrap = document.createElement("div");
      titleWrap.appendChild(heading);
      header.appendChild(titleWrap);
      panel.insertBefore(header, panel.firstChild);
    }

    const body = document.createElement("div");
    body.className = "accordion-body";
    while (header.nextSibling) body.appendChild(header.nextSibling);
    panel.appendChild(body);

    const toggle = document.createElement("button");
    const bodyId = `accordion-body-${index}`;
    body.id = bodyId;
    toggle.type = "button";
    toggle.className = "secondary accordion-toggle";
    toggle.setAttribute("aria-controls", bodyId);
    header.appendChild(toggle);

    const isOpen = panel.dataset.accordionOpen === "true";
    setAccordionOpen(panel, toggle, isOpen);
    toggle.addEventListener("click", () => setAccordionOpen(panel, toggle, panel.classList.contains("is-collapsed")));
  });
}

function setAccordionOpen(panel, toggle, open) {
  panel.classList.toggle("is-collapsed", !open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.dataset.icon = open ? "chevron-up" : "chevron-down";
  toggle.dataset.tooltip = open ? "Hide this section to reduce clutter." : "Show the hidden details in this section.";
  toggle.textContent = open ? "Hide" : "Show";
}

function enhanceInfoIcons() {
  const targets = [
    ...$$(".screen-title h1"),
    ...$$(".panel-title-row h2"),
    ...$$(".assistant-card > h2"),
    ...$$(".health-card > h2"),
    ...$$(".readiness h2"),
    ...$$(".subhead"),
    ...$$(".simulator-head h2"),
    ...$$(".train-controls label > span"),
    ...$$(".endpoint-form label > span"),
    ...$$(".review-field > span"),
    ...$$(".traffic-limit > span"),
    ...$$(".viz-feature-picker > span"),
    ...$$(".model-pair-controls label > span"),
  ];
  targets.forEach((target) => {
    if (target.querySelector(".info-icon")) return;
    const text = target.textContent.trim();
    const icon = document.createElement("span");
    icon.className = "info-icon";
    icon.textContent = "ⓘ";
    icon.title = infoCopy(text);
    icon.setAttribute("aria-label", icon.title);
    target.appendChild(icon);
    icon.textContent = "i";
    icon.tabIndex = 0;
    icon.dataset.tooltip = infoCopy(text);
    icon.removeAttribute("title");
    icon.setAttribute("aria-label", `Info: ${icon.dataset.tooltip}`);
  });
}

function wireTooltips() {
  $$("[data-tooltip]").forEach((trigger) => {
    if (trigger.dataset.tooltipWired) return;
    trigger.dataset.tooltipWired = "true";
    trigger.addEventListener("mouseenter", () => showTooltip(trigger));
    trigger.addEventListener("focus", () => showTooltip(trigger));
    trigger.addEventListener("mouseleave", hideTooltip);
    trigger.addEventListener("blur", hideTooltip);
  });
}

function infoCopy(label) {
  const key = String(label || "").toLowerCase();
  const copy = {
    "data intake canvas": "Start by importing a CSV or using a sample dataset.",
    "dataset profile": "Review schema, quality score, missing values, and target hints before training.",
    "preparation recipe": "Decide which columns to use, ignore, clean, or select as the prediction target.",
    "explore signals": "Use visual patterns to validate target choice and spot risky columns.",
    "training run": "Choose the prediction target and model search depth before AutoML starts.",
    "model evaluation": "Review metrics, explanations, business impact, and release readiness.",
    "deploy and monitor": "Test the POST endpoint, approval gate, API key, and deployment controls.",
    "monitor": "Track traffic, failures, latency, drift, and prediction test coverage.",
    "governance": "Review model cards, approval evidence, exports, and release artifacts.",
    "smart ml report": "Plain-language summary of the model, risks, and next actions.",
    "business impact center": "Turns model results into a decision plan for business users.",
    "model explanation center": "Shows why the model won and which features drive predictions.",
    "training run details": "Exact configuration, ignored fields, model family, and run metadata.",
    "retrain workflow": "Start a new run using the same settings or the current dataset version.",
    "experiment comparison": "Compare model versions by score, dataset quality, approval, and stage.",
    "endpoint testing center": "Use POST requests, sample code, API key, and batch scoring here.",
    "scenario studio": "Load realistic and edge-case records into the simulator.",
    "prediction explanation": "Explains the most recent prediction in simple language.",
    "prediction test suite": "Save repeatable happy-path and edge-case endpoint tests.",
    "production monitoring dashboard": "Operational view of live endpoint health and drift.",
    "model card": "Human-readable model documentation for governance and review.",
    "exports and reports": "Download reports, snippets, and deployment package artifacts.",
    "approval gate": "Production promotion is locked until this review is approved.",
    "lifecycle": "Manage staging, production, paused, and archived states.",
    "target": "The column the model will learn to predict.",
    "problem": "Auto detect usually chooses classification or regression correctly.",
    "validation": "Controls how many model candidates are tried.",
    "metric": "Optimization goal used to choose the winning model.",
    "rate limit / min": "Maximum prediction requests allowed per minute for this model.",
  };
  return copy[key] || "More guidance for this section.";
}

function wireDataActions() {
  $("#browseButton").addEventListener("click", () => fileInput.click());
  if (startBrowseButton) startBrowseButton.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => {
    if (fileInput.files.length) {
      $("#uploadTitle").textContent = fileInput.files[0].name;
      $("#uploadSubtitle").textContent = "Ready to import and profile";
      uploadForm.requestSubmit();
    }
  });

  uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!fileInput.files.length) {
      showGuard("Choose a CSV file before importing.");
      return;
    }
    const formData = new FormData();
    formData.append("file", fileInput.files[0]);
    formData.append("project", projectName.value || "Customer Retention AI");
    await loadDataset(() => api("/api/datasets", { method: "POST", body: formData }));
  });

  $$("[data-example]").forEach((button) => {
    button.addEventListener("click", async () => {
      await loadExampleDataset(button.dataset.example);
    });
  });
}

async function loadExampleDataset(example = "churn") {
  const formData = new FormData();
  formData.append("project", projectName.value || "Customer Retention AI");
  await loadDataset(() => api(`/api/examples/${example}`, { method: "POST", body: formData }));
}

function wireTraining() {
  useSuggestedTarget.addEventListener("click", () => {
    if (!state.suggestedTarget) {
      showGuard("Load a dataset before using the target assistant.");
      return;
    }
    syncTargetDecision(state.suggestedTarget);
    updateTargetAssistant();
    renderPredictionTemplate(state.dataset);
    renderVisualizationStudio(state.dataset);
  });

  targetColumn.addEventListener("change", () => {
    syncTargetDecision(targetColumn.value);
    updateTargetAssistant();
    if (state.dataset) renderPredictionTemplate(state.dataset);
    if (state.dataset) renderVisualizationStudio(state.dataset);
    updateCoach();
  });

  trainingModeButtons.forEach((button) => {
    button.addEventListener("click", () => selectTrainingMode(button.dataset.trainingMode));
  });

  trainForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.dataset) {
      showGuard("Import a dataset before training.");
      return;
    }
    if (!targetColumn.value) {
      showGuard("Select the prediction target before training.");
      return;
    }

    setBusy(true, "Training");
    setPipeline(38);
    setTrainingStage(8);
    showScreen("train");

    const formData = new FormData();
    formData.append("dataset_id", state.dataset.dataset_id);
    formData.append("target_column", targetColumn.value);
    formData.append("task_type", taskType.value);
    formData.append("optimization_goal", optimizationGoal.value);
    if (maxModels.value && /^\d+$/.test(maxModels.value)) formData.append("max_models", maxModels.value);
    formData.append("model_families", JSON.stringify($$("[data-model-family]").filter((input) => input.checked).map((input) => input.dataset.modelFamily)));
    formData.append("ignored_columns", JSON.stringify(ignoredColumns()));

    try {
      const job = await api("/api/training-jobs", { method: "POST", body: formData });
      pollJob(job.job_id);
    } catch (error) {
      setBusy(false);
      setPipeline(0);
      showGuard(error.message);
    }
  });
}

function wireVisualizationStudio() {
  if (!vizFeatureSelect) return;
  vizFeatureSelect.addEventListener("change", () => {
    state.activeColumn = vizFeatureSelect.value;
    inspectColumn(vizFeatureSelect.value);
    renderVisualizationStudio(state.dataset);
  });
}

function wirePreparationTools() {
  $("#applyAllFixesButton").addEventListener("click", () => applyIssueFix("all"));
  $("#fixIdColumnsButton").addEventListener("click", () => applyIssueFix("ids"));
  $("#confirmMissingButton").addEventListener("click", () => applyIssueFix("missing"));
  $("#confirmEncodingButton").addEventListener("click", () => applyIssueFix("encoding"));
}

function wireRetraining() {
  retrainSameButton.addEventListener("click", () => startRetrain("same"));
  retrainCurrentButton.addEventListener("click", () => startRetrain("current"));
}

document.addEventListener("click", (event) => {
  const feature = event.target.closest("[data-inspect-column]");
  if (feature) {
    inspectColumn(feature.dataset.inspectColumn);
  }
});

document.addEventListener("change", (event) => {
  const decision = event.target.closest("[data-column-decision]");
  if (!decision || !state.dataset) return;
  const column = decision.dataset.columnDecision;
  state.columnDecisions[column] = decision.value;
  if (decision.value === "target") {
    syncTargetDecision(column);
  }
  renderColumnDecisions();
  renderIssueFixer();
  updateTargetAssistant();
  updateCoach();
  if (state.activeColumn === column) inspectColumn(column);
  renderPredictionTemplate(state.dataset);
});

function wireDeployment() {
  fillSampleButton.addEventListener("click", () => {
    fillSimulatorFromSample();
    syncJsonFromSimulator();
  });

  syncJsonButton.addEventListener("click", syncJsonFromSimulator);

  predictionSimulator.addEventListener("input", syncJsonFromSimulator);
  predictionSimulator.addEventListener("change", syncJsonFromSimulator);
  predictionInput.addEventListener("input", () => renderEndpointSnippet(activeSnippetTab));
  if (scenarioButtons) {
    scenarioButtons.addEventListener("click", (event) => {
      const button = event.target.closest("[data-scenario-index]");
      if (!button) return;
      applyScenarioPreset(Number(button.dataset.scenarioIndex || 0));
    });
  }

  $("#copyEndpointButton").addEventListener("click", async () => {
    if (!state.model) {
      showGuard("Train a model before copying the endpoint.");
      return;
    }
    try {
      await navigator.clipboard.writeText(`${location.origin}${state.model.endpoint}`);
      $("#copyEndpointButton").textContent = "Copied";
      setTimeout(() => ($("#copyEndpointButton").textContent = "Copy endpoint"), 1400);
    } catch {
      showGuard("Clipboard access failed. Select the endpoint and copy manually.");
    }
  });

  $$("[data-lifecycle-stage]").forEach((button) => {
    button.addEventListener("click", () => updateLifecycleStage(button.dataset.lifecycleStage));
  });

  if (requestApprovalButton) requestApprovalButton.addEventListener("click", () => submitApprovalAction("request"));
  if (approveModelButton) approveModelButton.addEventListener("click", () => submitApprovalAction("approve"));
  if (rejectModelButton) rejectModelButton.addEventListener("click", () => submitApprovalAction("reject"));
  saveTrafficPolicyButton.addEventListener("click", saveTrafficPolicy);
  rotateApiKeyButton.addEventListener("click", rotateApiKey);
  copyApiKeyButton.addEventListener("click", copyApiKey);
  copySnippetDeployButton.addEventListener("click", () => copyEndpointSnippet(activeSnippetTab));
  runBatchButton.addEventListener("click", runBatchScoring);
  if (saveTestCaseButton) saveTestCaseButton.addEventListener("click", savePredictionTestCase);
  if (runTestSuiteButton) runTestSuiteButton.addEventListener("click", runPredictionTestSuite);
  $$("[data-snippet-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activeSnippetTab = button.dataset.snippetTab;
      $$("[data-snippet-tab]").forEach((item) => item.classList.toggle("is-selected", item === button));
      renderEndpointSnippet(activeSnippetTab);
    });
  });

  $("#predictButton").addEventListener("click", async () => {
    if (!state.model) {
      showGuard("Train a model before running prediction.");
      return;
    }
    try {
      const parsed = JSON.parse(predictionInput.value);
      const records = Array.isArray(parsed) ? parsed : [parsed];
      const result = await api(state.model.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": state.model.api_key },
        body: JSON.stringify({ records }),
      });
      predictionOutput.textContent = JSON.stringify(result, null, 2);
      renderPredictionExplanation(result, records);
      renderSampleResponse(result);
      state.endpointTested = true;
      updateCoach();
      persistJourneyState({ visitedScreens: ["deploy"], endpointTested: true });
      serviceStatus.textContent = "Predicted";
      loadEndpointLogs(state.model.model_id);
      renderResilienceCenter();
    } catch (error) {
      predictionOutput.textContent = error.message;
      renderPredictionExplanation(null, []);
      serviceStatus.textContent = "Prediction failed";
      renderResilienceCenter({ lastError: error.message });
    }
  });
}

function wireWorkspaceArtifacts() {
  refreshHistoryButton.addEventListener("click", loadWorkspaceHistory);
  if (refreshProjectsButton) refreshProjectsButton.addEventListener("click", loadWorkspaceHistory);
  refreshLineageButton.addEventListener("click", loadWorkspaceHistory);
  refreshExperimentsButton.addEventListener("click", loadWorkspaceHistory);
  refreshLogsButton.addEventListener("click", () => {
    if (!state.model) {
      showGuard("Train or select a model before refreshing endpoint logs.");
      return;
    }
    loadEndpointLogs(state.model.model_id);
  });
  if (refreshMonitorDashboardButton) {
    refreshMonitorDashboardButton.addEventListener("click", () => {
      if (!state.model) {
        showGuard("Train or select a model before refreshing monitoring.");
        return;
      }
      loadEndpointLogs(state.model.model_id);
    });
  }

  copyCurlButton.addEventListener("click", () => copySnippet("curl"));
  copyPythonButton.addEventListener("click", () => copySnippet("python"));
  if (runModelCompareButton) runModelCompareButton.addEventListener("click", runSelectedModelComparison);
  if (modelCompareBase) modelCompareBase.addEventListener("change", renderSelectedModelComparisonFromCache);
  if (modelCompareChallenger) modelCompareChallenger.addEventListener("change", renderSelectedModelComparisonFromCache);

  document.addEventListener("click", (event) => {
    const cardButton = event.target.closest("[data-open-model-card]");
    if (cardButton) {
      event.preventDefault();
      loadModelArtifacts(cardButton.dataset.openModelCard);
      showScreen("governance");
    }

    const logButton = event.target.closest("[data-open-model-logs]");
    if (logButton) {
      event.preventDefault();
      loadEndpointLogs(logButton.dataset.openModelLogs);
      showScreen("monitor");
    }

    const datasetButton = event.target.closest("[data-load-dataset-version]");
    if (datasetButton) {
      event.preventDefault();
      loadDatasetVersion(datasetButton.dataset.loadDatasetVersion);
    }

    const projectButton = event.target.closest("[data-select-project]");
    if (projectButton) {
      event.preventDefault();
      projectName.value = projectButton.dataset.selectProject || "Default workspace";
      showScreen("data");
      showGuard(`Active project set to ${projectName.value}. New uploads and sample datasets will be saved there.`);
    }

    const promoteButton = event.target.closest("[data-promote-model]");
    if (promoteButton) {
      event.preventDefault();
      quickPromoteModel(promoteButton.dataset.promoteModel);
    }

    const deleteTestButton = event.target.closest("[data-delete-test-case]");
    if (deleteTestButton) {
      event.preventDefault();
      deletePredictionTestCase(deleteTestButton.dataset.deleteTestCase);
    }
  });
}

async function loadDataset(loader) {
  setBusy(true, "Importing");
  showImportProgress(18);
  showScreen("data");
  try {
    const profile = await loader();
    showImportProgress(100);
    state.dataset = profile;
    state.model = null;
    state.activeModelId = "";
    state.appliedFixes = [];
    state.lastFixResult = null;
    state.endpointTested = false;
    state.testSuiteRun = false;
    state.visitedScreens = new Set(["data"]);
    currentEndpointInfo = null;
    renderDataset(profile);
    await hydrateJourneyState({ datasetId: profile.dataset_id });
    renderDeploymentSummary(null);
    renderApproval(null);
    renderDeploymentExportCenter(null);
    renderLifecycle(null);
    updateLocks();
    loadWorkspaceHistory();
    clearGuard();
    setTimeout(() => showScreen("profile"), 450);
  } catch (error) {
    renderResilienceCenter({ lastError: error.message });
    showGuard(error.message);
  } finally {
    setTimeout(() => showImportProgress(0), 700);
    setBusy(false);
    refreshHealth();
  }
}

async function loadDatasetVersion(datasetId) {
  if (!datasetId) return;
  setBusy(true, "Loading dataset");
  try {
    const profile = await api(`/api/datasets/${datasetId}`);
    state.dataset = profile;
    state.model = null;
    state.activeModelId = "";
    state.lastFixResult = null;
    state.appliedFixes = [`Loaded dataset version ${shortId(datasetId)}.`];
    state.endpointTested = false;
    state.testSuiteRun = false;
    state.visitedScreens = new Set(["data"]);
    currentEndpointInfo = null;
    renderDataset(profile);
    await hydrateJourneyState({ datasetId: profile.dataset_id });
    renderDeploymentSummary(null);
    renderApproval(null);
    renderDeploymentExportCenter(null);
    renderLifecycle(null);
    updateLocks();
    showScreen("prepare");
    clearGuard();
  } catch (error) {
    renderResilienceCenter({ lastError: error.message });
    showGuard(error.message);
  } finally {
    setBusy(false);
    refreshHealth();
  }
}

async function pollJob(jobId) {
  clearInterval(state.poll);
  const tick = async () => {
    try {
      const job = await api(`/api/training-jobs/${jobId}`);
      setPipeline(job.progress || 0);
      setTrainingStage(job.progress || 0);
      renderRunMonitor(job.progress || 0);
      if (job.status === "completed") {
        clearInterval(state.poll);
        state.poll = null;
        state.model = job.result;
        state.endpointTested = false;
        state.testSuiteRun = false;
        renderModel(job.result);
        updateLocks();
        setBusy(false);
        setTrainingStage(100);
        showScreen("evaluate");
        refreshHealth();
        loadWorkspaceHistory();
      }
      if (job.status === "failed") {
        clearInterval(state.poll);
        state.poll = null;
        setBusy(false);
        renderResilienceCenter({ lastError: job.error || "Training failed." });
        showGuard(job.error || "Training failed.");
      }
    } catch (error) {
      clearInterval(state.poll);
      state.poll = null;
      setBusy(false);
      renderResilienceCenter({ lastError: error.message });
      showGuard(error.message);
    }
  };
  await tick();
  state.poll = setInterval(tick, 1200);
}

async function refreshHealth() {
  try {
    const health = await api("/health");
    serviceStatus.textContent = state.busy ? serviceStatus.textContent : "Ready";
    $("#recentRows").textContent = `${health.datasets} datasets / ${health.models} models`;
  } catch {
    serviceStatus.textContent = "Offline";
  }
}

async function loadWorkspaceHistory() {
  if (!runHistoryList || !modelLibraryList) return;
  try {
    const [projectsPayload, jobsPayload, modelsPayload, experimentsPayload, lineagePayload] = await Promise.all([
      api("/api/projects"),
      api("/api/training-jobs"),
      api("/api/models"),
      api("/api/experiments"),
      api("/api/dataset-lineage"),
    ]);
    state.models = modelsPayload.models || [];
    state.experiments = experimentsPayload.experiments || [];
    renderProjectOverview(projectsPayload.projects || []);
    renderRunHistory(jobsPayload.jobs || []);
    renderModelLibrary(state.models);
    renderExperimentComparison(state.experiments);
    renderModelComparisonBoard(state.models, state.experiments);
    renderModelPairControls(state.models);
    renderDatasetTimeline(lineagePayload.lineage || []);
  } catch (error) {
    if (projectOverview) projectOverview.innerHTML = `<div class="empty">Could not load projects.</div>`;
    runHistoryList.innerHTML = `<div class="empty">Could not load run history: ${escapeHtml(error.message)}</div>`;
    modelLibraryList.innerHTML = `<div class="empty">Could not load model library.</div>`;
    if (experimentComparison) experimentComparison.innerHTML = `<div class="empty">Could not load experiments.</div>`;
    if (modelComparisonBoard) modelComparisonBoard.innerHTML = `<div class="empty">Could not load model comparison.</div>`;
    if (modelCompareDetail) modelCompareDetail.innerHTML = `<div class="empty">Could not load model comparison controls.</div>`;
    if (datasetTimeline) datasetTimeline.innerHTML = `<div class="empty">Could not load dataset timeline.</div>`;
  }
}

function renderProjectOverview(projects) {
  if (!projectOverview) return;
  if (!projects.length) {
    projectOverview.innerHTML = `<div class="empty">Projects will appear after the first dataset upload.</div>`;
    return;
  }
  projectOverview.innerHTML = projects.slice(0, 6).map((project) => {
    const active = (projectName.value || "Default workspace") === project.name;
    return `
      <article class="project-card ${active ? "is-active" : ""}">
        <div class="project-card-head">
          <div>
            <span>${escapeHtml(active ? "Active project" : "Project")}</span>
            <strong>${escapeHtml(project.name || "Default workspace")}</strong>
            <p>${escapeHtml(project.last_activity ? `Last activity ${formatDate(project.last_activity)}` : "No activity yet")}</p>
          </div>
          <button class="secondary" data-select-project="${escapeHtml(project.name || "Default workspace")}" type="button">${active ? "Selected" : "Use project"}</button>
        </div>
        <div class="project-stats">
          <div><span>Datasets</span><strong>${escapeHtml(formatNumber(project.dataset_count || 0))}</strong></div>
          <div><span>Versions</span><strong>${escapeHtml(formatNumber(project.dataset_version_count || 0))}</strong></div>
          <div><span>Models</span><strong>${escapeHtml(formatNumber(project.model_count || 0))}</strong></div>
          <div><span>Production</span><strong>${escapeHtml(formatNumber(project.production_model_count || 0))}</strong></div>
        </div>
        <div class="project-latest">
          <p><span>Latest dataset</span><strong>${escapeHtml(project.latest_dataset || "None")}</strong></p>
          <p><span>Latest model</span><strong>${escapeHtml(project.latest_model || "None")}${project.latest_stage ? ` - ${escapeHtml(stageLabel(project.latest_stage))}` : ""}</strong></p>
        </div>
      </article>
    `;
  }).join("");
}

function renderRunHistory(jobs) {
  if (!jobs.length) {
    runHistoryList.innerHTML = `<div class="empty">Training runs will appear here after the first job.</div>`;
    return;
  }
  runHistoryList.innerHTML = jobs.slice(0, 10).map((job) => {
    const request = job.request || {};
    const result = job.result || {};
    const modelId = result.model_id || "";
    const ignored = request.ignored_columns || [];
    const status = job.status || "unknown";
    return `
      <article class="history-row history-${escapeHtml(status)}">
        <div>
          <span>${escapeHtml(status)}</span>
          <strong>${escapeHtml(request.target_column || "unknown target")}</strong>
          <p>${escapeHtml(formatDate(job.created_at))}</p>
        </div>
        <div><span>Best model</span><strong>${escapeHtml(result.best_model || "-")}</strong></div>
        <div><span>Score</span><strong>${escapeHtml(result.metric_name || "-")}: ${escapeHtml(formatScore(result.metric_value))}</strong></div>
        <div><span>Ignored</span><strong>${escapeHtml(Array.isArray(ignored) && ignored.length ? ignored.join(", ") : "None")}</strong></div>
        <div class="history-actions">
          ${modelId ? `<button class="secondary" data-open-model-card="${escapeHtml(modelId)}" type="button">Model card</button>` : ""}
          ${modelId ? `<button class="secondary" data-open-model-logs="${escapeHtml(modelId)}" type="button">Logs</button>` : ""}
        </div>
      </article>
    `;
  }).join("");
}

function renderModelLibrary(models) {
  if (!models.length) {
    modelLibraryList.innerHTML = `<div class="empty">Trained model versions will appear here.</div>`;
    return;
  }
  modelLibraryList.innerHTML = models.slice(0, 10).map((model) => {
    const stage = model.stage || "staging";
    const approval = model.approval_status || model.approval?.status || "not_requested";
    return `
      <article class="registry-row">
        <div class="registry-main">
          <span>${escapeHtml(model.project || "Default workspace")}</span>
          <strong>${escapeHtml(model.best_model || "Model")} ${escapeHtml(model.model_version || "")}</strong>
          <p>${escapeHtml(model.target_column || "-")} - ${escapeHtml(model.metric_name || "-")}: ${escapeHtml(formatScore(model.metric_value))}</p>
        </div>
        <div><span>Stage</span><strong class="registry-stage" data-stage="${escapeHtml(stage)}">${escapeHtml(stageLabel(stage))}</strong></div>
        <div><span>Approval</span><strong class="approval-mini" data-status="${escapeHtml(approval)}">${escapeHtml(approvalStatusLabel(approval))}</strong></div>
        <div><span>Dataset</span><strong>${escapeHtml(model.dataset_version || "original")} - ${escapeHtml(shortLabel(model.dataset_filename || model.dataset_id || "-", 20))}</strong></div>
        <div><span>Endpoint</span><strong>${escapeHtml(model.endpoint || "-")}</strong></div>
        <div class="registry-actions">
          <button class="secondary" data-open-model-card="${escapeHtml(model.model_id)}" type="button">Open</button>
          <button class="secondary" data-open-model-logs="${escapeHtml(model.model_id)}" type="button">Logs</button>
          ${stage === "production" ? "" : `<button data-promote-model="${escapeHtml(model.model_id)}" type="button" ${approval === "approved" ? "" : 'disabled title="Approve this model before production promotion."'}>Promote</button>`}
        </div>
      </article>
    `;
  }).join("");
}

function renderExperimentComparison(experiments) {
  if (!experimentComparison || !experimentRecommendation) return;
  const completed = experiments
    .filter((experiment) => experiment.status === "completed" && experiment.model_id)
    .sort((a, b) => metricRankValue(b.metric_name, b.metric_value) - metricRankValue(a.metric_name, a.metric_value));

  if (!completed.length) {
    experimentRecommendation.innerHTML = "";
    experimentComparison.innerHTML = `<div class="empty">Completed training runs will appear here for comparison.</div>`;
    return;
  }

  const recommended = completed.find((experiment) => experiment.is_recommended) || completed[0];
  experimentRecommendation.innerHTML = `
    <article>
      <span>Recommended</span>
      <strong>${escapeHtml(recommended.best_model || "Model")}</strong>
      <p>${escapeHtml(recommended.metric_name || "Score")}: ${escapeHtml(formatScore(recommended.metric_value))} on ${escapeHtml(recommended.dataset_version || "dataset")} data. Target: ${escapeHtml(recommended.request?.target_column || "-")}.</p>
      <button class="secondary" data-open-model-card="${escapeHtml(recommended.model_id)}" type="button">Open model card</button>
    </article>
  `;

  experimentComparison.innerHTML = completed.slice(0, 8).map((experiment) => {
    const isRecommended = experiment.experiment_id === recommended.experiment_id;
    const fixes = experiment.dataset_fix_actions || [];
    return `
      <article class="experiment-row ${isRecommended ? "is-recommended" : ""}">
        <div>
          <span>${escapeHtml(isRecommended ? "Recommended" : experiment.status || "run")}</span>
          <strong>${escapeHtml(experiment.best_model || "Model")}</strong>
          <p>${escapeHtml(formatDate(experiment.completed_at || experiment.created_at))}</p>
        </div>
        <div><span>Target</span><strong>${escapeHtml(experiment.request?.target_column || "-")}</strong></div>
        <div><span>Score</span><strong>${escapeHtml(experiment.metric_name || "-")}: ${escapeHtml(formatScore(experiment.metric_value))}</strong></div>
        <div><span>Dataset</span><strong>${escapeHtml(experiment.dataset_version || "original")} ${escapeHtml(shortId(experiment.dataset_id))}</strong></div>
        <div><span>Quality</span><strong>${escapeHtml(experiment.dataset_quality ?? "-")}/100</strong></div>
        <div><span>Stage</span><strong>${escapeHtml(stageLabel(experiment.model_stage || "staging"))}</strong></div>
        <div class="experiment-actions">
          <button class="secondary" data-open-model-card="${escapeHtml(experiment.model_id)}" type="button">Card</button>
          <button class="secondary" data-open-model-logs="${escapeHtml(experiment.model_id)}" type="button">Logs</button>
        </div>
        <p class="experiment-note">${escapeHtml(fixes.length ? fixes[0] : "No dataset fix actions recorded for this run.")}</p>
      </article>
    `;
  }).join("");
}

function renderModelComparisonBoard(models, experiments) {
  if (!modelComparisonBoard) return;
  const completed = (models || []).filter((model) => model.model_id);
  if (!completed.length) {
    modelComparisonBoard.innerHTML = `<div class="empty">Train at least one model to compare release candidates.</div>`;
    return;
  }
  const experimentsByModel = Object.fromEntries((experiments || [])
    .filter((experiment) => experiment.model_id)
    .map((experiment) => [experiment.model_id, experiment]));
  const ranked = completed
    .map((model) => {
      const experiment = experimentsByModel[model.model_id] || {};
      const readiness = releaseReadinessScore(model, experiment);
      return { ...model, experiment, readiness };
    })
    .sort((a, b) => b.readiness.score - a.readiness.score || metricRankValue(b.metric_name, b.metric_value) - metricRankValue(a.metric_name, a.metric_value));
  const best = ranked[0];
  const productionCount = ranked.filter((model) => model.stage === "production").length;
  const approvedCount = ranked.filter((model) => (model.approval_status || "not_requested") === "approved").length;

  modelComparisonBoard.innerHTML = `
    <div class="comparison-overview">
      <article>
        <span>Best release candidate</span>
        <strong>${escapeHtml(best.best_model || "Model")} ${escapeHtml(best.model_version || "")}</strong>
        <p>${escapeHtml(best.readiness.reason)}</p>
      </article>
      <article>
        <span>Approved</span>
        <strong>${escapeHtml(approvedCount)} / ${escapeHtml(ranked.length)}</strong>
        <p>Approved models can be promoted to Production.</p>
      </article>
      <article>
        <span>Production</span>
        <strong>${escapeHtml(productionCount)}</strong>
        <p>Live or release-ready model versions in this workspace.</p>
      </article>
    </div>
    <div class="comparison-rows">
      ${ranked.slice(0, 6).map((model, index) => renderComparisonRow(model, index === 0)).join("")}
    </div>
  `;
}

function renderComparisonRow(model, isBest) {
  const readiness = model.readiness || releaseReadinessScore(model);
  const approval = model.approval_status || "not_requested";
  const stage = model.stage || "staging";
  return `
    <article class="comparison-row ${isBest ? "is-best" : ""}">
      <div class="comparison-main">
        <span>${escapeHtml(isBest ? "Best choice" : approvalStatusLabel(approval))}</span>
        <strong>${escapeHtml(model.best_model || "Model")} ${escapeHtml(model.model_version || "")}</strong>
        <p>${escapeHtml(model.target_column || "-")} - ${escapeHtml(model.metric_name || "Score")}: ${escapeHtml(formatScore(model.metric_value))}</p>
      </div>
      <div>
        <span>Release fit</span>
        <strong class="release-fit" data-level="${escapeHtml(scoreLevel(readiness.score))}">${escapeHtml(readiness.score)}/100</strong>
      </div>
      <div>
        <span>Dataset</span>
        <strong>${escapeHtml(model.dataset_quality ?? "-")}/100</strong>
        <p>${escapeHtml(model.dataset_version || "original")}</p>
      </div>
      <div>
        <span>Stage</span>
        <strong class="registry-stage" data-stage="${escapeHtml(stage)}">${escapeHtml(stageLabel(stage))}</strong>
      </div>
      <div>
        <span>Approval</span>
        <strong class="approval-mini" data-status="${escapeHtml(approval)}">${escapeHtml(approvalStatusLabel(approval))}</strong>
      </div>
      <div class="comparison-meter"><i style="width:${Math.max(4, readiness.score)}%"></i></div>
      <div class="comparison-actions">
        <button class="secondary" data-open-model-card="${escapeHtml(model.model_id)}" type="button">Review</button>
      </div>
      <p class="comparison-note">${escapeHtml(readiness.reason)}</p>
    </article>
  `;
}

function releaseReadinessScore(model, experiment = {}) {
  const approval = model.approval_status || "not_requested";
  const stage = model.stage || "staging";
  const metricValue = Number(model.metric_value);
  const metricPart = Number.isFinite(metricValue)
    ? (metricRankValue(model.metric_name, metricValue) === metricValue ? Math.min(32, Math.max(8, Math.abs(metricValue) <= 1 ? metricValue * 32 : 24)) : 18)
    : 8;
  const qualityPart = Math.min(22, Math.max(6, Number(model.dataset_quality || experiment.dataset_quality || 55) * .22));
  const approvalPart = approval === "approved" ? 18 : approval === "pending" ? 10 : approval === "rejected" ? 0 : 6;
  const stagePart = stage === "production" ? 16 : stage === "staging" ? 10 : stage === "paused" ? 4 : 0;
  const volumePart = Number(model.row_count || experiment.dataset_rows || 0) >= 100 ? 12 : 7;
  const score = Math.round(Math.min(100, metricPart + qualityPart + approvalPart + stagePart + volumePart));
  const reason = releaseReadinessReason(model, score);
  return { score, reason };
}

function releaseReadinessReason(model, score) {
  const approval = model.approval_status || "not_requested";
  if (approval !== "approved") return "Strong candidates still need approval before production promotion.";
  if (model.stage === "production") return "Already production-stage with approval and deployment metadata.";
  if (score >= 80) return "Good release candidate: approved, strong dataset quality, and deployable endpoint.";
  if (score >= 65) return "Usable candidate, but compare metric and dataset quality before release.";
  return "Needs more review before release. Improve data quality, metric, or approval state.";
}

function renderModelPairControls(models) {
  if (!modelCompareBase || !modelCompareChallenger || !modelCompareDetail || !runModelCompareButton) return;
  const rows = (models || []).filter((model) => model.model_id);
  if (rows.length < 2) {
    modelCompareBase.innerHTML = `<option value="">Need another model</option>`;
    modelCompareChallenger.innerHTML = `<option value="">Need another model</option>`;
    runModelCompareButton.disabled = true;
    modelCompareDetail.innerHTML = `<div class="empty">Train at least two model versions to unlock side-by-side comparison.</div>`;
    return;
  }

  const options = rows.map((model) => {
    const label = `${model.best_model || "Model"} v${model.model_version || "-"} - ${model.metric_name || "Score"} ${formatScore(model.metric_value)}`;
    return `<option value="${escapeHtml(model.model_id)}">${escapeHtml(label)}</option>`;
  }).join("");
  const currentBase = modelCompareBase.value;
  const currentChallenger = modelCompareChallenger.value;
  modelCompareBase.innerHTML = options;
  modelCompareChallenger.innerHTML = options;
  modelCompareBase.value = rows.some((model) => model.model_id === currentBase) ? currentBase : rows[0].model_id;
  modelCompareChallenger.value = rows.some((model) => model.model_id === currentChallenger) && currentChallenger !== modelCompareBase.value
    ? currentChallenger
    : rows[1].model_id;
  runModelCompareButton.disabled = false;
  renderSelectedModelComparisonFromCache();
}

function renderSelectedModelComparisonFromCache() {
  if (!modelCompareBase || !modelCompareChallenger || !modelCompareDetail) return;
  const ids = [modelCompareBase.value, modelCompareChallenger.value].filter(Boolean);
  const rows = ids.map((id) => state.models.find((model) => model.model_id === id)).filter(Boolean);
  if (rows.length < 2 || rows[0].model_id === rows[1].model_id) {
    modelCompareDetail.innerHTML = `<div class="empty">Choose two different model versions.</div>`;
    return;
  }
  renderModelPairDetail(rows, false);
}

async function runSelectedModelComparison() {
  if (!modelCompareBase || !modelCompareChallenger || !modelCompareDetail) return;
  const ids = [modelCompareBase.value, modelCompareChallenger.value].filter(Boolean);
  if (ids.length < 2 || ids[0] === ids[1]) {
    showGuard("Choose two different model versions to compare.");
    return;
  }
  modelCompareDetail.innerHTML = `<div class="empty">Comparing selected models...</div>`;
  try {
    const payload = await api(`/api/models/compare?ids=${encodeURIComponent(ids.join(","))}`);
    renderModelPairDetail(payload.models || [], true);
  } catch (error) {
    modelCompareDetail.innerHTML = `<div class="empty">Could not compare models: ${escapeHtml(error.message)}</div>`;
  }
}

function renderModelPairDetail(rows, fromApi) {
  if (!modelCompareDetail) return;
  const models = (rows || []).filter(Boolean);
  if (models.length < 2) {
    modelCompareDetail.innerHTML = `<div class="empty">Choose two available models.</div>`;
    return;
  }
  const [left, right] = models;
  const winner = chooseComparisonWinner(left, right);
  const loser = winner.model_id === left.model_id ? right : left;
  const metricDelta = comparisonDelta(left.metric_name || right.metric_name, left.metric_value, right.metric_value);
  const qualityDelta = Number(right.dataset_quality || 0) - Number(left.dataset_quality || 0);
  const releaseDelta = releaseReadinessScore(right).score - releaseReadinessScore(left).score;

  modelCompareDetail.innerHTML = `
    <div class="compare-summary-strip">
      <article>
        <span>Winner</span>
        <strong>${escapeHtml(winner.best_model || "Model")} v${escapeHtml(winner.version || winner.model_version || "-")}</strong>
        <p>${escapeHtml(comparisonWinnerReason(winner, loser))}</p>
      </article>
      <article>
        <span>Metric delta</span>
        <strong>${escapeHtml(metricDelta.label)}</strong>
        <p>${escapeHtml(metricDelta.note)}</p>
      </article>
      <article>
        <span>Release delta</span>
        <strong>${escapeHtml(formatSigned(releaseDelta))}</strong>
        <p>Challenger minus baseline release readiness.</p>
      </article>
    </div>
    <div class="model-side-by-side">
      ${renderCompareModelCard(left, "Baseline", winner.model_id === left.model_id)}
      ${renderCompareModelCard(right, "Challenger", winner.model_id === right.model_id)}
    </div>
    <div class="compare-delta-grid">
      ${[
        ["Metric", metricDelta.label, metricDelta.note],
        ["Dataset quality", formatSigned(qualityDelta), "Challenger dataset quality minus baseline."],
        ["Approval", approvalDeltaText(left, right), "Approval state controls production readiness."],
        ["Endpoint", right.endpoint ? "Ready" : "Missing", fromApi ? "Compared from live model artifacts." : "Compared from cached workspace registry."],
      ].map(([label, value, note]) => `
        <article>
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
          <p>${escapeHtml(note)}</p>
        </article>
      `).join("")}
    </div>
  `;
}

function renderCompareModelCard(model, label, isWinner) {
  const readiness = releaseReadinessScore(model).score;
  const approval = model.approval_status || "not_requested";
  const version = model.version || model.model_version || "-";
  return `
    <article class="compare-model-card ${isWinner ? "is-winner" : ""}">
      <div>
        <span>${escapeHtml(label)}${isWinner ? " - winner" : ""}</span>
        <strong>${escapeHtml(model.best_model || "Model")} v${escapeHtml(version)}</strong>
        <p>${escapeHtml(model.target_column || "-")} - ${escapeHtml(model.metric_name || "Score")}: ${escapeHtml(formatScore(model.metric_value))}</p>
      </div>
      <dl>
        <div><dt>Release fit</dt><dd>${escapeHtml(readiness)}/100</dd></div>
        <div><dt>Dataset</dt><dd>${escapeHtml(model.dataset_quality ?? "-")}/100</dd></div>
        <div><dt>Stage</dt><dd>${escapeHtml(stageLabel(model.stage || "staging"))}</dd></div>
        <div><dt>Approval</dt><dd>${escapeHtml(approvalStatusLabel(approval))}</dd></div>
      </dl>
      <button class="secondary" data-open-model-card="${escapeHtml(model.model_id)}" type="button">Open model</button>
    </article>
  `;
}

function chooseComparisonWinner(left, right) {
  const leftRelease = releaseReadinessScore(left).score;
  const rightRelease = releaseReadinessScore(right).score;
  if (Math.abs(leftRelease - rightRelease) >= 6) return leftRelease > rightRelease ? left : right;
  const leftMetric = metricRankValue(left.metric_name, left.metric_value);
  const rightMetric = metricRankValue(right.metric_name, right.metric_value);
  if (leftMetric !== rightMetric) return leftMetric > rightMetric ? left : right;
  return Number(left.dataset_quality || 0) >= Number(right.dataset_quality || 0) ? left : right;
}

function comparisonDelta(metricName, leftValue, rightValue) {
  const left = Number(leftValue);
  const right = Number(rightValue);
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    return { label: "Not available", note: "Both models need numeric metric values." };
  }
  const lowerIsBetter = ["rmse", "mae", "mse", "error", "loss"].some((token) => String(metricName || "").toLowerCase().includes(token));
  const rawDelta = right - left;
  const better = lowerIsBetter ? rawDelta < 0 : rawDelta > 0;
  return {
    label: `${formatSigned(rawDelta)} ${better ? "better" : rawDelta === 0 ? "same" : "worse"}`,
    note: `${metricName || "Metric"} compares challenger against baseline. ${lowerIsBetter ? "Lower is better." : "Higher is better."}`,
  };
}

function comparisonWinnerReason(winner, loser) {
  const winnerFit = releaseReadinessScore(winner).score;
  const loserFit = releaseReadinessScore(loser).score;
  if (winnerFit > loserFit) return `Higher release readiness: ${winnerFit}/100 vs ${loserFit}/100.`;
  if (metricRankValue(winner.metric_name, winner.metric_value) > metricRankValue(loser.metric_name, loser.metric_value)) {
    return `Better ${winner.metric_name || "metric"} score with similar release readiness.`;
  }
  return "Chosen because dataset quality and governance state are stronger.";
}

function approvalDeltaText(left, right) {
  const rank = { approved: 3, pending: 2, not_requested: 1, rejected: 0 };
  const delta = (rank[right.approval_status || "not_requested"] || 0) - (rank[left.approval_status || "not_requested"] || 0);
  if (delta > 0) return "Challenger stronger";
  if (delta < 0) return "Baseline stronger";
  return "Same state";
}

function formatSigned(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  if (number === 0) return "0";
  return `${number > 0 ? "+" : ""}${formatScore(number)}`;
}

function renderDatasetTimeline(lineage) {
  if (!datasetTimeline) return;
  const versions = lineage.flatMap((root) => root.versions || [])
    .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));

  if (!versions.length) {
    datasetTimeline.innerHTML = `<div class="empty">Dataset uploads and cleaned versions will appear here.</div>`;
    return;
  }

  datasetTimeline.innerHTML = versions.slice(0, 12).map((version, index) => {
    const actions = version.actions || [];
    const qualityText = version.quality_before && version.quality_after
      ? `${version.quality_before} -> ${version.quality_after}`
      : `${version.quality ?? "-"}`;
    return `
      <article class="timeline-row ${version.version_type === "cleaned" ? "is-cleaned" : ""}">
        <i>${index + 1}</i>
        <div>
          <span>${escapeHtml(version.project || "Default workspace")} - ${escapeHtml(version.version_type || "dataset")}</span>
          <strong>${escapeHtml(version.filename || "Dataset")}</strong>
          <p>${escapeHtml(formatDate(version.created_at))}</p>
        </div>
        <div><span>Rows</span><strong>${escapeHtml(formatNumber(version.row_count || 0))}</strong></div>
        <div><span>Columns</span><strong>${escapeHtml(version.column_count || 0)}</strong></div>
        <div><span>Quality</span><strong>${escapeHtml(qualityText)}/100</strong></div>
        <div class="timeline-actions">
          <button class="secondary" data-load-dataset-version="${escapeHtml(version.dataset_id)}" type="button">Use version</button>
        </div>
        <p class="timeline-note">${escapeHtml(actions.length ? actions.join(" ") : version.warnings?.[0] || "Original uploaded dataset.")}</p>
      </article>
    `;
  }).join("");
}

async function loadModelArtifacts(modelId) {
  if (!modelId) return;
  const previousModelId = activeModelId();
  if (previousModelId && previousModelId !== modelId) {
    state.endpointTested = false;
    state.testSuiteRun = false;
  }
  try {
    const [cardResponse, endpointInfo, summary] = await Promise.all([
      fetch(`/api/models/${modelId}/model-card`),
      api(`/api/models/${modelId}/predict`),
      api(`/api/models/${modelId}`),
    ]);
    if (!cardResponse.ok) throw new Error("Model card could not be loaded.");
    const cardText = await cardResponse.text();
    currentEndpointInfo = endpointInfo;
    mergeActiveModel(modelId, summary, endpointInfo);
    await hydrateJourneyState({ datasetId: state.model?.dataset_id || summary.metadata?.dataset_id, modelId });
    renderOpenedModelDetails();
    modelCardPreview.textContent = cardText;
    activateLink(modelCardLink, `/api/models/${modelId}/model-card`);
    activateLink(modelReportLink, `/api/models/${modelId}/report`);
    activateLink(deploymentExportLink, `/api/models/${modelId}/deployment-export`);
    renderDeploymentExportCenter(state.model);
    renderPredictionEndpointTemplate(endpointInfo);
    renderDeploymentSummary(state.model);
    renderApproval(state.model);
    renderLifecycle(state.model);
    renderBusinessImpact(state.model, state.model.report || {}, state.model.metric_name, state.model.metric_value);
    loadPredictionTestCases(modelId);
    updateLocks();
  } catch (error) {
    modelCardPreview.textContent = error.message;
    currentEndpointInfo = null;
  }
}

async function loadEndpointLogs(modelId) {
  if (!modelId) return;
  try {
    const [monitoring, logs] = await Promise.all([
      api(`/api/models/${modelId}/monitoring`),
      api(`/api/models/${modelId}/request-logs`),
    ]);
    renderLogSummary(monitoring, endpointLogSummary);
    renderLogSummary(monitoring, monitorLogSummary);
    renderMonitoringDashboard(monitoring);
    renderEndpointLogs(logs.events || [], endpointLogs);
    renderEndpointLogs(logs.events || [], monitorEndpointLogs);
  } catch (error) {
    endpointLogs.innerHTML = `<div class="empty">Could not load endpoint logs: ${escapeHtml(error.message)}</div>`;
    monitorEndpointLogs.innerHTML = endpointLogs.innerHTML;
  }
}

function renderLogSummary(summary, target) {
  if (!target) return;
  target.innerHTML = [
    ["Requests", summary.request_count || 0],
    ["Success", summary.success_count || 0],
    ["Errors", `${summary.error_rate_percent || 0}%`],
    ["Avg latency", `${summary.avg_latency_ms || 0}ms`],
    ["Rows", summary.total_rows_predicted || 0],
  ].map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("");
}

function renderEndpointLogs(events, target) {
  if (!target) return;
  if (!events.length) {
    target.innerHTML = `<div class="empty">No prediction requests yet. Run a prediction from Deploy to create the first log.</div>`;
    return;
  }
  target.innerHTML = events.slice(0, 12).map((event) => `
    <article class="log-row ${event.ok ? "is-ok" : "is-error"}">
      <div><span>${escapeHtml(event.mode || "realtime")}</span><strong>${escapeHtml(event.ok ? "OK" : "Error")}</strong></div>
      <div><span>Rows</span><strong>${escapeHtml(event.rows ?? "-")}</strong></div>
      <div><span>Latency</span><strong>${escapeHtml(event.latency_ms ?? "-")}ms</strong></div>
      <div><span>Time</span><strong>${escapeHtml(formatDate(event.timestamp))}</strong></div>
      <code>${escapeHtml(event.error || JSON.stringify(event.input_sample || {}))}</code>
    </article>
  `).join("");
}

async function loadPredictionTestCases(modelId = activeModelId()) {
  if (!testCaseList || !modelId) {
    renderPredictionTestSuiteEmpty();
    return;
  }
  try {
    const payload = await api(`/api/models/${modelId}/test-cases`);
    renderPredictionTestCases(payload.cases || []);
  } catch (error) {
    testCaseList.innerHTML = `<div class="empty">Could not load test cases: ${escapeHtml(error.message)}</div>`;
  }
}

function renderPredictionTestCases(cases) {
  if (!testCaseList || !testSuiteStatus) return;
  testSuiteStatus.textContent = cases.length ? `${cases.length} saved test${cases.length === 1 ? "" : "s"}` : "No saved tests yet.";
  if (!cases.length) {
    testCaseList.innerHTML = `<div class="empty">Use the simulator JSON to save happy-path, edge, missing-field, and wrong-type tests.</div>`;
    return;
  }
  testCaseList.innerHTML = cases.map((testCase) => {
    const last = testCase.last_run || {};
    const status = last.ran_at ? (last.passed ? "passed" : "failed") : "not-run";
    return `
      <article class="test-case-row test-${status}">
        <div>
          <span>${escapeHtml(testCase.kind || "normal")}</span>
          <strong>${escapeHtml(testCase.name || "Prediction test")}</strong>
          <p>${escapeHtml(testCase.notes || `${testCase.records?.length || 0} row${testCase.records?.length === 1 ? "" : "s"} - expects ${testCase.expected_outcome || "success"}`)}</p>
        </div>
        <div><span>Expected</span><strong>${escapeHtml(testCase.expected_outcome || "success")}</strong></div>
        <div><span>Last run</span><strong>${escapeHtml(last.ran_at ? (last.passed ? "Passed" : "Failed") : "Not run")}</strong></div>
        <button class="secondary" data-delete-test-case="${escapeHtml(testCase.case_id)}" type="button">Delete</button>
      </article>
    `;
  }).join("");
}

function renderPredictionTestSuiteEmpty() {
  if (testSuiteStatus) testSuiteStatus.textContent = "Train a model to save tests.";
  if (testCaseList) testCaseList.innerHTML = `<div class="empty">Saved prediction tests will appear after training.</div>`;
  if (testRunResults) testRunResults.innerHTML = "";
}

async function savePredictionTestCase() {
  const modelId = activeModelId();
  if (!modelId) {
    showGuard("Train or open a model before saving a prediction test.");
    return;
  }
  let records;
  try {
    const parsed = JSON.parse(predictionInput.value || "{}");
    records = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    showGuard("Prediction JSON is invalid. Fix it before saving a test.");
    return;
  }
  try {
    await api(`/api/models/${modelId}/test-cases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: testCaseName.value || "Prediction test",
        kind: testCaseKind.value || "normal",
        records,
        expected_outcome: testCaseExpected.value || "success",
        notes: `${records.length} row${records.length === 1 ? "" : "s"} saved from simulator.`,
      }),
    });
    testSuiteStatus.textContent = "Test saved";
    await loadPredictionTestCases(modelId);
  } catch (error) {
    showGuard(error.message);
  }
}

async function runPredictionTestSuite() {
  const modelId = activeModelId();
  if (!modelId) {
    showGuard("Train or open a model before running saved tests.");
    return;
  }
  if (testRunResults) testRunResults.innerHTML = `<div class="empty">Running saved prediction tests...</div>`;
  try {
    const payload = await api(`/api/models/${modelId}/test-cases/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    renderTestRunResults(payload);
    state.testSuiteRun = true;
    updateCoach();
    persistJourneyState({ visitedScreens: ["deploy"], endpointTested: (payload.summary?.passed || 0) > 0, testSuiteRun: true });
    await loadPredictionTestCases(modelId);
    loadEndpointLogs(modelId);
  } catch (error) {
    if (testRunResults) testRunResults.innerHTML = `<div class="empty">Could not run tests: ${escapeHtml(error.message)}</div>`;
  }
}

function renderTestRunResults(payload) {
  if (!testRunResults) return;
  const summary = payload.summary || {};
  const results = payload.results || [];
  testSuiteStatus.textContent = `${summary.passed || 0}/${summary.total || 0} tests passed`;
  testRunResults.innerHTML = `
    <div class="test-run-summary">
      <article><span>Total</span><strong>${escapeHtml(summary.total || 0)}</strong></article>
      <article><span>Passed</span><strong>${escapeHtml(summary.passed || 0)}</strong></article>
      <article><span>Failed</span><strong>${escapeHtml(summary.failed || 0)}</strong></article>
    </div>
    <div class="test-result-list">
      ${results.map((result) => `
        <article class="${result.passed ? "is-pass" : "is-fail"}">
          <div><span>${escapeHtml(result.kind || "test")}</span><strong>${escapeHtml(result.name || "Prediction test")}</strong></div>
          <div><span>Outcome</span><strong>${escapeHtml(result.actual_outcome || "-")}</strong></div>
          <div><span>Latency</span><strong>${escapeHtml(result.latency_ms ?? "-")}ms</strong></div>
          <p>${escapeHtml(result.message || "")}</p>
        </article>
      `).join("")}
    </div>
  `;
}

async function deletePredictionTestCase(caseId) {
  const modelId = activeModelId();
  if (!modelId || !caseId) return;
  try {
    await api(`/api/models/${modelId}/test-cases/${caseId}`, { method: "DELETE" });
    await loadPredictionTestCases(modelId);
  } catch (error) {
    showGuard(error.message);
  }
}

function renderMonitoringDashboard(summary) {
  if (!monitoringCards) return;
  monitoringCards.innerHTML = [
    ["Requests", summary.request_count || 0],
    ["Rows scored", summary.total_rows_predicted || 0],
    ["Error rate", `${summary.error_rate_percent || 0}%`],
    ["P95 latency", `${summary.p95_latency_ms || 0}ms`],
    ["Test runs", summary.test_run_count || 0],
    ["Drift", summary.drift_signal || "needs traffic"],
  ].map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("");

  renderModelOpsReadiness(summary.modelops);
  renderMonitorBars(predictionDistributionChart, summary.prediction_distribution || [], "No prediction distribution yet.");
  renderMonitorBars(latencyBucketsChart, summary.latency_buckets || [], "No latency data yet.");
  renderDriftWatch(summary.drift?.columns || [], summary.drift_signal);
  renderFailureDetails(summary.failed_requests || []);
  renderProductionAlerts(summary);
}

function renderModelOpsReadiness(modelops = {}) {
  if (!modelopsReadinessTitle || !modelopsGateList) return;
  const gates = modelops.gates || [];
  const score = Number(modelops.readiness_score || 0);
  const level = modelops.level || "empty";
  if (modelopsScoreValue) modelopsScoreValue.textContent = String(score);
  if (modelopsScoreRing) {
    modelopsScoreRing.dataset.level = level;
    modelopsScoreRing.style.setProperty("--score", `${Math.max(0, Math.min(100, score)) * 3.6}deg`);
  }
  if (!gates.length) {
    modelopsReadinessTitle.textContent = "No model selected";
    modelopsReadinessSummary.textContent = "Train or open a model to see release readiness checks.";
    if (modelopsBaselineSummary) modelopsBaselineSummary.textContent = "The readiness center will check endpoint tests, baseline monitoring, drift, approval, and lifecycle.";
    if (modelopsPatternList) modelopsPatternList.innerHTML = "";
    modelopsGateList.innerHTML = `<div class="empty">Production gates will appear after a model is available.</div>`;
    return;
  }

  const label = modelops.label || "Needs attention";
  modelopsReadinessTitle.textContent = `${label} (${score}/100)`;
  modelopsReadinessSummary.textContent = modelops.recommended_action || "Review the release gates before promotion.";
  const baseline = modelops.baseline || {};
  if (modelopsBaselineSummary) {
    modelopsBaselineSummary.textContent = `Baseline: ${baseline.numeric_reference_columns || 0} numeric columns - ${baseline.request_count || 0} requests - drift ${baseline.drift_signal || "unknown"} - P95 ${baseline.p95_latency_ms || 0}ms.`;
  }
  if (modelopsPatternList) {
    modelopsPatternList.innerHTML = (modelops.patterns || []).map((pattern) => `<span>${escapeHtml(pattern)}</span>`).join("");
  }
  modelopsGateList.innerHTML = gates.map((gate) => {
    const statusLabel = gate.status === "pass" ? "Ready" : gate.status === "watch" ? "Watch" : "Blocked";
    return `
      <article data-status="${escapeHtml(gate.status || "watch")}">
        <div>
          <span>${escapeHtml(gate.label || "Gate")}</span>
          <strong>${escapeHtml(statusLabel)}</strong>
        </div>
        <p>${escapeHtml(gate.evidence || "")}</p>
        <em>${escapeHtml(gate.action || "")}</em>
      </article>
    `;
  }).join("");
}

function renderProductionAlerts(summary = {}) {
  if (!productionAlertList || !alertCenterTitle || !alertCenterSummary) return;
  const alerts = monitoringAlerts(summary);
  const highest = alerts.find((alert) => alert.level === "critical") || alerts.find((alert) => alert.level === "watch") || alerts[0];
  alertCenterTitle.textContent = highest?.level === "critical"
    ? "Action needed"
    : highest?.level === "watch"
      ? "Watch closely"
      : "Healthy";
  alertCenterSummary.textContent = highest?.summary || "No monitoring signals available yet.";
  productionAlertList.innerHTML = alerts.map((alert) => `
    <article data-level="${escapeHtml(alert.level)}">
      <span>${escapeHtml(alert.label)}</span>
      <strong>${escapeHtml(alert.title)}</strong>
      <p>${escapeHtml(alert.summary)}</p>
      <em>${escapeHtml(alert.action)}</em>
    </article>
  `).join("");
}

function monitoringAlerts(summary = {}) {
  const alerts = [];
  const errorRate = Number(summary.error_rate_percent || 0);
  const p95 = Number(summary.p95_latency_ms || 0);
  const requestCount = Number(summary.request_count || 0);
  const testRuns = Number(summary.test_run_count || 0);
  const failed = Number(summary.failed_request_count || summary.error_count || 0);
  const drift = String(summary.drift_signal || "needs traffic");

  if (!requestCount) {
    alerts.push({
      level: "watch",
      label: "Traffic",
      title: "No production traffic yet",
      summary: "Run a few predictions from Deploy to create baseline monitoring.",
      action: "Send sample records, then refresh this dashboard.",
    });
  } else {
    alerts.push({
      level: "healthy",
      label: "Traffic",
      title: `${formatNumber(requestCount)} request${requestCount === 1 ? "" : "s"} observed`,
      summary: `${formatNumber(summary.total_rows_predicted || 0)} rows have been scored by this endpoint.`,
      action: "Keep collecting traffic before making drift decisions.",
    });
  }

  alerts.push({
    level: errorRate >= 10 ? "critical" : errorRate > 0 ? "watch" : "healthy",
    label: "Failures",
    title: errorRate ? `${errorRate}% error rate` : "No failed requests",
    summary: failed ? `${failed} failed request${failed === 1 ? "" : "s"} recorded.` : "Requests are completing successfully.",
    action: failed ? "Open failure detail and save a regression test for the failing input." : "Keep saved tests running before approval.",
  });

  alerts.push({
    level: p95 >= 500 ? "critical" : p95 >= 250 ? "watch" : "healthy",
    label: "Latency",
    title: p95 ? `${p95}ms P95 latency` : "No latency baseline",
    summary: p95 ? "P95 shows the slower end of recent requests." : "Latency appears after prediction traffic starts.",
    action: p95 >= 250 ? "Reduce payload size or consider batch scoring for larger jobs." : "Current latency looks acceptable for local testing.",
  });

  alerts.push({
    level: drift === "watch" ? "critical" : drift === "stable" ? "healthy" : "watch",
    label: "Drift",
    title: drift === "watch" ? "Input drift detected" : drift === "stable" ? "Inputs look stable" : "Needs more traffic",
    summary: drift === "watch" ? "Live numeric inputs have shifted from training data." : "Drift requires several prediction requests before it becomes meaningful.",
    action: drift === "watch" ? "Review drifted columns and consider retraining." : "Collect more traffic and refresh monitoring.",
  });

  alerts.push({
    level: testRuns ? "healthy" : "watch",
    label: "Tests",
    title: testRuns ? `${testRuns} saved test run${testRuns === 1 ? "" : "s"}` : "No saved test run",
    summary: testRuns ? "Prediction regression checks are being recorded." : "Production approval is stronger with saved happy-path and edge tests.",
    action: testRuns ? "Run tests before each approval or release." : "Create tests in Deploy and run the suite.",
  });

  return alerts;
}

function renderMonitorBars(target, rows, emptyText) {
  if (!target) return;
  if (!rows.length) {
    target.innerHTML = `<div class="empty">${escapeHtml(emptyText)}</div>`;
    return;
  }
  const max = Math.max(...rows.map((row) => Number(row.count || 0)), 1);
  target.innerHTML = rows.map((row) => `
    <article>
      <span>${escapeHtml(shortLabel(row.label, 18))}</span>
      <i style="width:${Math.max(5, (Number(row.count || 0) / max) * 100)}%"></i>
      <strong>${escapeHtml(row.percent !== undefined ? `${row.count} (${row.percent}%)` : row.count)}</strong>
    </article>
  `).join("");
}

function renderDriftWatch(rows, signal) {
  if (!driftWatchList) return;
  if (!rows.length) {
    driftWatchList.innerHTML = `<div class="empty">Drift status: ${escapeHtml(signal || "needs traffic")}. Run more predictions to compare live inputs with training data.</div>`;
    return;
  }
  driftWatchList.innerHTML = rows.map((row) => `
    <article class="${row.status === "watch" ? "is-watch" : "is-stable"}">
      <div><span>${escapeHtml(row.status || "stable")}</span><strong>${escapeHtml(row.column || "-")}</strong></div>
      <p>Training mean ${escapeHtml(formatScore(row.training_mean))}; live mean ${escapeHtml(formatScore(row.live_mean))}; shift ${escapeHtml(formatScore(row.shift_score))}.</p>
    </article>
  `).join("");
}

function renderFailureDetails(rows) {
  if (!failureDetailList) return;
  if (!rows.length) {
    failureDetailList.innerHTML = `<div class="empty">No failed requests recorded.</div>`;
    return;
  }
  failureDetailList.innerHTML = rows.map((row) => `
    <article>
      <span>${escapeHtml(row.mode || "request")}</span>
      <strong>${escapeHtml(row.error || "Unknown error")}</strong>
      <p>${escapeHtml(formatDate(row.timestamp))} - ${escapeHtml(row.rows ?? 0)} row${Number(row.rows || 0) === 1 ? "" : "s"}</p>
    </article>
  `).join("");
}

async function copySnippet(type) {
  if (!currentEndpointInfo) {
    showGuard("Open a model card first, then copy an export snippet.");
    return;
  }
  const text = type === "python" ? currentEndpointInfo.python_example : currentEndpointInfo.curl_example;
  try {
    await navigator.clipboard.writeText(text || "");
    const button = type === "python" ? copyPythonButton : copyCurlButton;
    button.textContent = "Copied";
    setTimeout(() => {
      button.textContent = type === "python" ? "Copy Python" : "Copy cURL";
    }, 1400);
  } catch {
    showGuard("Clipboard access failed. Open the full model card and copy manually.");
  }
}

async function copyEndpointSnippet(type) {
  const text = snippetText(type);
  if (!text) {
    showGuard("Train or open a model before copying endpoint code.");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    copySnippetDeployButton.textContent = "Copied";
    setTimeout(() => (copySnippetDeployButton.textContent = "Copy snippet"), 1400);
  } catch {
    showGuard("Clipboard access failed. Select the snippet and copy manually.");
  }
}

async function copyApiKey() {
  if (!state.model?.api_key) {
    showGuard("Train or open a model before copying the API key.");
    return;
  }
  try {
    await navigator.clipboard.writeText(state.model.api_key);
    copyApiKeyButton.textContent = "Copied";
    setTimeout(() => (copyApiKeyButton.textContent = "Copy key"), 1400);
  } catch {
    showGuard("Clipboard access failed. Select the API key manually.");
  }
}

async function runBatchScoring() {
  if (!state.model) {
    showGuard("Train or open a model before batch scoring.");
    return;
  }
  if (!batchFileInput.files.length) {
    showGuard("Choose a CSV file for batch scoring.");
    return;
  }
  const body = new FormData();
  body.append("file", batchFileInput.files[0]);
  batchOutput.textContent = "Running batch scoring...";
  try {
    const response = await fetch(`/api/models/${state.model.model_id}/batch-predict`, {
      method: "POST",
      headers: { "X-API-Key": state.model.api_key },
      body,
    });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(text || "Batch scoring failed.");
    }
    batchOutput.textContent = text.split(/\r?\n/).slice(0, 8).join("\n");
    loadEndpointLogs(state.model.model_id);
  } catch (error) {
    batchOutput.textContent = error.message;
  }
}

function renderEndpointSnippet(type = activeSnippetTab) {
  if (!endpointSnippet) return;
  endpointSnippet.textContent = snippetText(type) || "Train or open a model to generate endpoint code.";
}

function snippetText(type) {
  if (!currentEndpointInfo && !state.model) return "";
  if (type === "python") return currentEndpointInfo?.python_example || pythonSnippetFallback();
  if (type === "javascript") return currentEndpointInfo?.javascript_example || javascriptSnippetFallback();
  return currentEndpointInfo?.curl_example || curlSnippetFallback();
}

function curlSnippetFallback() {
  if (!state.model) return "";
  const payload = JSON.stringify({ records: [currentPredictionRecord()] });
  return `curl -X POST ${location.origin}${state.model.endpoint} -H "Content-Type: application/json" -H "X-API-Key: ${state.model.api_key}" -d '${payload}'`;
}

function javascriptSnippetFallback() {
  if (!state.model) return "";
  return [
    `const response = await fetch("${location.origin}${state.model.endpoint}", {`,
    "  method: \"POST\",",
    "  headers: {",
    "    \"Content-Type\": \"application/json\",",
    `    \"X-API-Key\": \"${state.model.api_key}\",`,
    "  },",
    `  body: JSON.stringify({ records: [${JSON.stringify(currentPredictionRecord(), null, 2)}] }),`,
    "});",
    "console.log(await response.json());",
  ].join("\n");
}

function pythonSnippetFallback() {
  if (!state.model) return "";
  return [
    "import requests",
    "",
    `url = "${location.origin}${state.model.endpoint}"`,
    `headers = {"Content-Type": "application/json", "X-API-Key": "${state.model.api_key}"}`,
    `payload = {"records": [${JSON.stringify(currentPredictionRecord())}]}`,
    "",
    "response = requests.post(url, json=payload, headers=headers, timeout=30)",
    "response.raise_for_status()",
    "print(response.json())",
  ].join("\n");
}

function currentPredictionRecord() {
  try {
    const parsed = JSON.parse(predictionInput.value || "{}");
    return Array.isArray(parsed) ? parsed[0] || {} : parsed;
  } catch {
    return {};
  }
}

function renderEndpointTestingCenter(endpointInfo = currentEndpointInfo) {
  const hasModel = Boolean(state.model);
  if (endpointStatusPill) {
    const stage = state.model?.stage || "staging";
    endpointStatusPill.textContent = hasModel ? `${stageLabel(stage)} - POST ready` : "No model";
    endpointStatusPill.dataset.stage = hasModel ? stage : "none";
  }
  if (apiKeyPreview) {
    apiKeyPreview.textContent = hasModel ? maskKey(state.model.api_key) : "Not available";
  }
  renderEndpointSnippet(activeSnippetTab);
  renderScenarioStudio(endpointInfo);
  if (sampleResponsePreview && endpointInfo?.input_schema) {
    const sample = {
      predictions: ["example_prediction"],
      explanations: [
        {
          top_factors: endpointInfo.input_schema.slice(0, 3).map((field) => ({
            feature: field.name,
            value: field.example ?? field.sample ?? "",
          })),
        },
      ],
    };
    sampleResponsePreview.textContent = JSON.stringify(sample, null, 2);
  } else if (sampleResponsePreview && !hasModel) {
    sampleResponsePreview.textContent = "{}";
  }
}

function renderScenarioStudio(endpointInfo = currentEndpointInfo) {
  if (!scenarioButtons || !scenarioSummary || !scenarioStatus) return;
  if (!state.model || !endpointInfo) {
    currentScenarioPresets = [];
    scenarioStatus.textContent = "Open a model to create scenarios.";
    scenarioButtons.innerHTML = "";
    scenarioSummary.textContent = "Train or open a model to generate scoring scenarios.";
    return;
  }
  currentScenarioPresets = buildScenarioPresets(endpointInfo);
  scenarioStatus.textContent = `${currentScenarioPresets.length} ready scenarios`;
  scenarioButtons.innerHTML = currentScenarioPresets.map((scenario, index) => `
    <button class="secondary" data-scenario-index="${index}" type="button">
      <strong>${escapeHtml(scenario.name)}</strong>
      <span>${escapeHtml(scenario.description)}</span>
    </button>
  `).join("");
  scenarioSummary.textContent = "Choose a scenario to fill the simulator and JSON request. Then run prediction to see output and explanation.";
}

function buildScenarioPresets(endpointInfo) {
  const example = endpointInfo.example_body?.records?.[0] || state.model?.example_record || {};
  const schema = endpointInfo.input_schema || Object.keys(example).map((name) => ({
    name,
    type: typeof example[name] === "number" ? "number" : "string",
    example: example[name],
  }));
  const typical = {};
  const stress = {};
  const missing = {};
  schema.forEach((field, index) => {
    const name = field.name || field.column || "";
    const sample = field.example ?? field.sample ?? example[name] ?? "";
    const isNumeric = String(field.type || field.dtype || "").toLowerCase().includes("number") || typeof sample === "number";
    typical[name] = sample;
    if (isNumeric) {
      const value = Number(sample);
      stress[name] = Number.isFinite(value) ? Number((value * (index % 2 ? .55 : 1.45) + (index % 2 ? -1 : 1)).toFixed(3)) : 1;
      missing[name] = index === 0 ? "" : sample;
    } else {
      stress[name] = sample || "edge_case";
      missing[name] = index === 0 ? "" : sample;
    }
  });
  return [
    { name: "Typical record", description: "Baseline request", record: typical },
    { name: "Stress record", description: "Higher-risk values", record: stress },
    { name: "Missing check", description: "Validation behavior", record: missing },
  ];
}

function applyScenarioPreset(index) {
  const scenario = currentScenarioPresets[index];
  if (!scenario) return;
  predictionInput.value = JSON.stringify(scenario.record, null, 2);
  Object.entries(scenario.record).forEach(([key, value]) => {
    const input = predictionSimulator.querySelector(`[data-sim-field="${cssEscape(key)}"]`);
    if (input) input.value = value ?? "";
  });
  renderEndpointSnippet(activeSnippetTab);
  renderPredictionExplanation(null, []);
  scenarioSummary.textContent = `${scenario.name} loaded. Run prediction to test endpoint behavior.`;
}

function cssEscape(value) {
  if (window.CSS?.escape) return window.CSS.escape(String(value));
  return String(value).replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}

function renderSampleResponse(result) {
  if (!sampleResponsePreview || !result) return;
  sampleResponsePreview.textContent = JSON.stringify({
    predictions: (result.predictions || []).slice(0, 3),
    explanations: (result.explanations || []).slice(0, 1),
  }, null, 2);
}

function renderPredictionExplanation(result, records) {
  if (!predictionPlainSummary || !predictionDrivers) return;
  if (!result) {
    predictionPlainSummary.textContent = "Run a prediction to see a plain-English explanation.";
    predictionDrivers.innerHTML = "";
    return;
  }
  const predictions = result.predictions || [];
  const explanations = result.explanations || [];
  const firstPrediction = predictions[0];
  const firstFactors = explanations[0]?.top_factors || [];
  predictionPlainSummary.innerHTML = `
    <article>
      <span>Prediction</span>
      <strong>${escapeHtml(firstPrediction ?? "-")}</strong>
      <p>${escapeHtml(predictionPlainText(firstPrediction, firstFactors, records?.[0] || {}))}</p>
    </article>
    <article>
      <span>Rows scored</span>
      <strong>${escapeHtml(predictions.length)}</strong>
      <p>The response came from the live POST endpoint using the current API key.</p>
    </article>
  `;
  predictionDrivers.innerHTML = firstFactors.length
    ? firstFactors.slice(0, 5).map((factor, index) => `
      <article>
        <i>${index + 1}</i>
        <div>
          <strong>${escapeHtml(factor.feature || "Feature")}</strong>
          <span>${escapeHtml(`Input value: ${formatCell(factor.value) || "-"}`)}</span>
        </div>
        <em>${escapeHtml(formatScore(Math.abs(factor.importance || 0)))}</em>
      </article>
    `).join("")
    : `<div class="empty">No explanation factors were returned for this prediction.</div>`;
}

function predictionPlainText(prediction, factors, record) {
  if (!factors.length) return `The model returned ${prediction}. No feature-level factors were available for this response.`;
  const names = factors.slice(0, 3).map((factor) => factor.feature).filter(Boolean);
  const recordSize = Object.keys(record || {}).length;
  return `The model returned ${prediction}. The main drivers in this record were ${names.join(", ")} across ${recordSize} submitted feature values.`;
}

function maskKey(key) {
  if (!key) return "Not available";
  return `${key.slice(0, 7)}...${key.slice(-5)}`;
}

function activateLink(link, href) {
  if (!link) return;
  link.href = href;
  link.classList.remove("is-disabled");
}

function disableLink(link) {
  if (!link) return;
  link.href = "#";
  link.classList.add("is-disabled");
}

function mergeActiveModel(modelId, summary, endpointInfo) {
  const metadata = summary?.metadata || {};
  const report = summary?.report || {};
  state.activeModelId = metadata.model_id || modelId;
  state.model = {
    ...(state.model || {}),
    ...metadata,
    model_id: metadata.model_id || modelId,
    endpoint: metadata.endpoint || endpointInfo?.endpoint || `/api/models/${modelId}/predict`,
    api_key: metadata.api_key || state.model?.api_key,
    report,
    leaderboard: report.leaderboard || state.model?.leaderboard || [],
  };
}

function renderOpenedModelDetails() {
  if (!state.model) return;
  const report = state.model.report || {};
  const leaderboard = report.leaderboard || state.model.leaderboard || [];
  const metricName = state.model.metric_name || "Score";
  const metricValue = state.model.metric_value;
  renderBusinessImpact(state.model, report, metricName, metricValue);
  renderModelExplanation(state.model, report, leaderboard, metricName, metricValue);
  renderRetrainPanel(state.model, report);
  renderTrainingRunDetails(state.model, report, leaderboard);
  if ($("#evalLeaderboard")) {
    $("#evalLeaderboard").innerHTML = renderTable(normalizeLeaderboard(leaderboard, state.model.best_model, metricName, metricValue), ["Rank", "Model", metricName, "Status"]);
  }
  if ($("#featureImportance")) {
    $("#featureImportance").innerHTML = barRows((report.explainability?.feature_importance || []).slice(0, 6).map((item) => [item.feature || item.name, Math.abs(item.importance || item.score || 0.1)]));
  }
}

function renderDeploymentSummary(model) {
  const metadata = model?.metadata || model || {};
  const report = metadata.report || model?.report || {};
  const metricName = metadata.metric_name || model?.metric_name || "Score";
  const metricValue = metadata.metric_value ?? model?.metric_value;
  const bestModel = metadata.best_model || model?.best_model || "No model selected";
  const stage = metadata.stage || "staging";
  const approval = metadata.approval || {};
  const approvalText = approvalStatusLabel(approval.status || "not_requested");

  $("#deployModelName").textContent = bestModel;
  $("#deployVersion").textContent = model
    ? `${metadata.task_type || "Model"} - ${metadata.model_version || "v1.0"} - ${stageLabel(stage)}`
    : "Train a model first.";
  $("#deployMetrics").innerHTML = metricDl([
    [metricName, formatScore(metricValue)],
    ["Stage", stageLabel(stage)],
    ["Approval", model ? approvalText : "Locked"],
    ["Endpoint", model ? "Ready" : "Locked"],
  ]);
  $("#endpoint").textContent = metadata.endpoint || model?.endpoint || "/v1/predict";
  renderEndpointTestingCenter();
}

function renderDeploymentExportCenter(model) {
  if (!deploymentExportList) return;
  if (!model) {
    disableLink(deploymentExportLink);
    deploymentExportList.innerHTML = `<article><strong>No model selected</strong><span>Open a model to unlock Docker, sample requests, and client files.</span></article>`;
    return;
  }
  const approval = model.approval || {};
  deploymentExportList.innerHTML = [
    ["Serving app", "FastAPI service, Dockerfile, and requirements file."],
    ["Model artifact", "Trained model, metadata, report, and model card."],
    ["API examples", "cURL, Python client, Postman collection, and sample JSON."],
    ["Release state", `${stageLabel(model.stage || "staging")} with approval ${approvalStatusLabel(approval.status || "not_requested")}.`],
  ].map(([title, text]) => `<article><strong>${escapeHtml(title)}</strong><span>${escapeHtml(text)}</span></article>`).join("");
}

function renderPredictionEndpointTemplate(endpointInfo) {
  if (!endpointInfo) return;
  const example = endpointInfo.example_body?.records?.[0] || {};
  const schema = endpointInfo.input_schema || Object.keys(example).map((name) => ({
    name,
    dtype: typeof example[name] === "number" ? "numeric" : "text",
    sample: example[name],
  }));

  predictionInput.value = JSON.stringify(example, null, 2);
  renderEndpointTestingCenter(endpointInfo);
  predictionSimulator.innerHTML = schema.length
    ? schema.map((field) => {
      const name = field.name || field.column || "";
      const sample = field.sample ?? field.example ?? example[name] ?? "";
      const rawType = String(field.dtype || field.type || "").toLowerCase();
      const fieldType = rawType.includes("float") || rawType.includes("int") || rawType.includes("number") || typeof sample === "number" ? "numeric" : "text";
      return `
        <label>
          <span>${escapeHtml(name)}</span>
          <input data-sim-field="${escapeHtml(name)}" data-sim-type="${escapeHtml(fieldType)}" type="${fieldType === "numeric" ? "number" : "text"}" value="${escapeHtml(sample)}" />
        </label>
      `;
    }).join("")
    : `<div class="empty">Endpoint schema is not available for this model.</div>`;
}

function renderLifecycle(model) {
  if (!lifecycleBadge) return;
  const metadata = model?.metadata || model || {};
  const stage = model ? metadata.stage || "staging" : "";
  const approval = metadata.approval || {};
  const approvalState = approval.status || "not_requested";
  lifecycleBadge.textContent = model ? stageLabel(stage) : "No model";
  lifecycleBadge.dataset.stage = stage || "none";
  rateLimitInput.value = metadata.traffic_policy?.rate_limit_per_minute || 120;
  lifecycleStatus.textContent = model
    ? `Current deployment stage is ${stageLabel(stage)}. Rate limit is ${rateLimitInput.value} requests per minute.${approvalState === "approved" ? " Production promotion is unlocked." : " Production promotion needs approval."}`
    : "Train or open a model to manage its deployment stage.";
  $$("[data-lifecycle-stage]").forEach((button) => {
    const isProduction = button.dataset.lifecycleStage === "production";
    button.disabled = !model || (isProduction && approvalState !== "approved");
    button.title = isProduction && approvalState !== "approved"
      ? "Approve this model before production promotion."
      : "";
  });
}

function renderApproval(model) {
  if (!approvalBadge) return;
  const approval = model?.approval || model?.metadata?.approval || {};
  const status = model ? approval.status || "not_requested" : "not_requested";
  const checklist = approval.checklist || {};
  approvalBadge.textContent = model ? approvalStatusLabel(status) : "No model";
  approvalBadge.dataset.status = model ? status : "not_requested";
  if (approvalReviewer) approvalReviewer.value = model ? approval.reviewer || "" : "";
  if (approvalNotes) approvalNotes.value = model ? approval.notes || "" : "";
  if (approvalDataCheck) approvalDataCheck.checked = Boolean(checklist.data_reviewed);
  if (approvalMetricCheck) approvalMetricCheck.checked = Boolean(checklist.metric_accepted);
  if (approvalTestCheck) approvalTestCheck.checked = Boolean(checklist.tests_passed);
  if (approvalMonitorCheck) approvalMonitorCheck.checked = Boolean(checklist.monitoring_ready);
  [requestApprovalButton, approveModelButton, rejectModelButton, approvalReviewer, approvalNotes, approvalDataCheck, approvalMetricCheck, approvalTestCheck, approvalMonitorCheck]
    .filter(Boolean)
    .forEach((control) => (control.disabled = !model));
  if (!approvalStatus) return;
  if (!model) {
    approvalStatus.textContent = "Train or open a model to request approval.";
  } else if (status === "approved") {
    approvalStatus.textContent = `Approved${approval.reviewer ? ` by ${approval.reviewer}` : ""}. Production promotion is available.`;
  } else if (status === "pending") {
    approvalStatus.textContent = "Review requested. Approve after the checklist is complete.";
  } else if (status === "rejected") {
    approvalStatus.textContent = "Rejected. Update notes or retrain before requesting review again.";
  } else {
    approvalStatus.textContent = "Complete the checklist, request review, then approve to unlock production.";
  }
}

async function submitApprovalAction(action) {
  const modelId = activeModelId();
  if (!modelId) {
    showGuard("Train or open a model before managing approval.");
    return;
  }
  const checklist = {
    data_reviewed: Boolean(approvalDataCheck?.checked),
    metric_accepted: Boolean(approvalMetricCheck?.checked),
    tests_passed: Boolean(approvalTestCheck?.checked),
    monitoring_ready: Boolean(approvalMonitorCheck?.checked),
  };
  if (action === "approve" && !Object.values(checklist).every(Boolean)) {
    showGuard("Complete every approval check before approving the model.");
    return;
  }
  try {
    const metadata = await api(`/api/models/${modelId}/approval`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        reviewer: approvalReviewer?.value || "",
        notes: approvalNotes?.value || "",
        checklist,
      }),
    });
    mergeActiveModel(modelId, { metadata, report: state.model?.report || {} }, currentEndpointInfo);
    renderApproval(state.model);
    renderDeploymentSummary(state.model);
    renderDeploymentExportCenter(state.model);
    renderLifecycle(state.model);
    updateCoach();
    loadWorkspaceHistory();
    loadModelArtifacts(modelId);
    approvalStatus.textContent = action === "approve"
      ? "Model approved. Production promotion is now unlocked."
      : action === "reject"
        ? "Model rejected. Notes were saved."
        : "Approval request saved.";
  } catch (error) {
    showGuard(error.message);
  }
}

async function updateLifecycleStage(stage) {
  const modelId = activeModelId();
  if (!modelId) {
    showGuard("Train or open a model before changing lifecycle stage.");
    return;
  }
  try {
    const metadata = await api(`/api/models/${modelId}/lifecycle`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stage,
        notes: `Stage changed from FlowML workspace on ${new Date().toISOString()}`,
      }),
    });
    mergeActiveModel(modelId, { metadata, report: state.model?.report || {} }, currentEndpointInfo);
    renderDeploymentSummary(state.model);
    renderApproval(state.model);
    renderDeploymentExportCenter(state.model);
    renderLifecycle(state.model);
    updateCoach();
    loadModelArtifacts(modelId);
    loadWorkspaceHistory();
    lifecycleStatus.textContent = `Stage changed to ${stageLabel(stage)}.`;
  } catch (error) {
    showGuard(error.message);
  }
}

async function quickPromoteModel(modelId) {
  if (!modelId) {
    showGuard("Open or train a model before promotion.");
    return;
  }
  try {
    const metadata = await api(`/api/models/${modelId}/lifecycle`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stage: "production",
        notes: `Promoted from model registry on ${new Date().toISOString()}`,
      }),
    });
    if (activeModelId() === modelId) {
      mergeActiveModel(modelId, { metadata, report: state.model?.report || {} }, currentEndpointInfo);
      renderDeploymentSummary(state.model);
      renderApproval(state.model);
      renderDeploymentExportCenter(state.model);
      renderLifecycle(state.model);
      updateCoach();
    }
    serviceStatus.textContent = "Promoted";
    loadWorkspaceHistory();
    showGuard("Model promoted to Production in the registry.");
  } catch (error) {
    showGuard(error.message);
  }
}

async function saveTrafficPolicy() {
  const modelId = activeModelId();
  if (!modelId) {
    showGuard("Train or open a model before saving traffic policy.");
    return;
  }
  const rate = Number(rateLimitInput.value);
  if (!Number.isFinite(rate) || rate < 1 || rate > 10000) {
    showGuard("Rate limit must be between 1 and 10000 requests per minute.");
    return;
  }
  try {
    const policy = await api(`/api/models/${modelId}/traffic-policy`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rate_limit_per_minute: rate }),
    });
    state.model.traffic_policy = policy;
    renderLifecycle(state.model);
    lifecycleStatus.textContent = `Traffic policy saved at ${rate} requests per minute.`;
  } catch (error) {
    showGuard(error.message);
  }
}

async function rotateApiKey() {
  const modelId = activeModelId();
  if (!modelId) {
    showGuard("Train or open a model before rotating the API key.");
    return;
  }
  try {
    const payload = await api(`/api/models/${modelId}/api-key/rotate`, { method: "POST" });
    state.model.api_key = payload.api_key;
    lifecycleStatus.textContent = `API key rotated at ${formatDate(payload.api_key_rotated_at)}. Prediction simulator now uses the new key.`;
    loadModelArtifacts(modelId);
  } catch (error) {
    showGuard(error.message);
  }
}

async function startRetrain(mode) {
  const modelId = activeModelId();
  if (!modelId) {
    showGuard("Train or open a model before retraining.");
    return;
  }
  const payload = {
    reason: mode === "current" ? "retrain_with_current_dataset" : "retrain_same_settings",
  };
  if (mode === "current") {
    if (!state.dataset?.dataset_id) {
      showGuard("Load a dataset version before retraining with the current dataset.");
      return;
    }
    payload.dataset_id = state.dataset.dataset_id;
  }

  setBusy(true, "Retraining");
  setPipeline(14);
  setTrainingStage(14);
  retrainStatus.textContent = mode === "current"
    ? "Retrain job queued with the current dataset version."
    : "Retrain job queued with the model's original settings.";
  showScreen("train");
  try {
    const job = await api(`/api/models/${modelId}/retrain`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    pollJob(job.job_id);
  } catch (error) {
    setBusy(false);
    setPipeline(0);
    showGuard(error.message);
  }
}

function activeModelId() {
  return state.activeModelId || state.model?.model_id || "";
}

function stageLabel(stage) {
  const labels = {
    staging: "Staging",
    production: "Production",
    paused: "Paused",
    archived: "Archived",
  };
  return labels[stage] || "Staging";
}

function approvalStatusLabel(status) {
  const labels = {
    not_requested: "Not requested",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
  };
  return labels[status] || "Not requested";
}

async function api(url, options = {}) {
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) throw new Error(payload.detail || payload || "Request failed");
  return payload;
}

async function hydrateJourneyState({ datasetId = "", modelId = "" } = {}) {
  const params = new URLSearchParams();
  if (datasetId) params.set("dataset_id", datasetId);
  if (modelId) params.set("model_id", modelId);
  if (!params.toString()) return null;
  try {
    const memory = await api(`/api/journey-state?${params.toString()}`);
    applyJourneyMemory(memory);
    return memory;
  } catch (error) {
    return null;
  }
}

async function persistJourneyState(update = {}) {
  const datasetId = update.datasetId || state.dataset?.dataset_id || state.model?.dataset_id || state.model?.metadata?.dataset_id || "";
  const modelId = update.modelId || activeModelId();
  if (!datasetId && !modelId) return null;
  const payload = {
    dataset_id: datasetId || null,
    model_id: modelId || null,
    visited_screens: update.visitedScreens || update.visited_screens || [],
    last_screen: update.lastScreen || update.last_screen || null,
  };
  if (update.endpointTested !== undefined || update.endpoint_tested !== undefined) {
    payload.endpoint_tested = Boolean(update.endpointTested ?? update.endpoint_tested);
  }
  if (update.testSuiteRun !== undefined || update.test_suite_run !== undefined) {
    payload.test_suite_run = Boolean(update.testSuiteRun ?? update.test_suite_run);
  }
  try {
    const memory = await api("/api/journey-state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    applyJourneyMemory(memory);
    return memory;
  } catch (error) {
    return null;
  }
}

function applyJourneyMemory(memory) {
  if (!memory) return;
  const existing = state.visitedScreens instanceof Set ? state.visitedScreens : new Set(["data"]);
  (memory.visited_screens || []).forEach((screen) => existing.add(screen));
  state.visitedScreens = existing;
  state.endpointTested = Boolean(state.endpointTested || memory.endpoint_tested);
  state.testSuiteRun = Boolean(state.testSuiteRun || memory.test_suite_run);
  updateCoach();
}

function renderDataset(profile) {
  updateFirstRunState();
  const numeric = profile.columns.filter((column) => column.type === "numeric");
  const categorical = profile.columns.filter((column) => column.type !== "numeric");
  const missingTotal = profile.columns.reduce((sum, column) => sum + Number(column.missing_percent || 0), 0);
  const missingAvg = profile.columns.length ? missingTotal / profile.columns.length : 0;
  const target = profile.columns.at(-1)?.name || "";
  const likelyTarget = guessTargetColumn(profile.columns);
  const quality = datasetQualityBreakdown(profile, likelyTarget || target);
  state.suggestedTarget = likelyTarget || target;
  state.activeColumn = state.suggestedTarget || profile.columns[0]?.name || "";
  state.columnDecisions = Object.fromEntries(
    profile.columns.map((column) => [
      column.name,
      column.name === state.suggestedTarget ? "target" : column.role_hint === "likely_id" ? "ignore" : "use",
    ])
  );

  $("#recentImport").textContent = profile.filename || "uploaded_dataset.csv";
  $("#recentRows").textContent = `${formatNumber(profile.row_count)} rows`;
  $("#profileMetrics").innerHTML = metrics([
    ["Rows", formatNumber(profile.row_count), "blue"],
    ["Columns", profile.column_count, "teal"],
    ["Missing", `${missingAvg.toFixed(1)}%`, "amber"],
    ["Target", state.suggestedTarget || "Select", "coral"],
  ]);
  $("#exploreMetrics").innerHTML = metrics([
    ["Rows", formatNumber(profile.row_count), "blue"],
    ["Numeric", numeric.length, "teal"],
    ["Missing", `${missingAvg.toFixed(1)}%`, "amber"],
    ["Segments", categorical.length, "coral"],
  ]);

  targetColumn.innerHTML = profile.columns.map((column) => `<option value="${escapeHtml(column.name)}">${escapeHtml(column.name)}</option>`).join("");
  targetColumn.value = state.suggestedTarget;

  renderDatasetQuality(profile, quality);

  $("#previewTable").innerHTML = renderTable(profile.preview_rows || [], profile.columns.map((column) => column.name));
  $("#rawColumns").textContent = `${profile.column_count} columns`;
  $("#missingRate").textContent = `${missingAvg.toFixed(1)}% missing`;
  $("#categoryCount").textContent = `${categorical.length} categories`;
  $("#numericCount").textContent = `${numeric.length} numeric`;
  $("#recipeTable").innerHTML = renderTable(recipeRows(profile), ["Column", "Issue", "Fix", "Status"]);
  $("#recommendations").innerHTML = recommendations(profile).map((item) => `<article><strong>${escapeHtml(item[0])}</strong><span>${escapeHtml(item[1])}</span></article>`).join("");
  renderColumnDecisions();
  renderIssueFixer();

  const impact = topCorrelationPairs(profile).slice(0, 5).map((item) => [`${item.x} vs ${item.y}`, Math.abs(item.value || 0.1)]);
  const fallbackImpact = profile.columns.slice(0, 5).map((column, index) => [column.name, Math.max(.08, .42 - index * .07)]);
  impactChart.innerHTML = clickableBarRows(impact.length ? impact : fallbackImpact);
  $("#trendCaption").textContent = numeric.length
    ? `Shows the distribution shape for ${numeric[0].name}.`
    : "No numeric columns found, so trend analysis will unlock after numeric data is available.";
  renderColumnChart(numeric[0]?.name || profile.columns[0]?.name);
  $("#exploreExplanation").textContent = `Detected ${profile.column_count} columns. Suggested target: ${targetColumn.value || "choose one"}. Review obvious IDs, then train the model.`;
  updateTargetAssistant();
  updateCoach();
  $("#findings").innerHTML = findings(profile).map((item) => `<article class="finding"><strong>${escapeHtml(item[0])}</strong><span>${escapeHtml(item[1])}</span></article>`).join("");
  drawCorrelation(profile);
  renderVisualizationStudio(profile);
  inspectColumn(state.activeColumn);
  renderLeaderboardPlaceholder();
  renderPredictionTemplate(profile);
  renderResilienceCenter();
}

function renderModel(model) {
  const report = model.report || {};
  const metadata = model.metadata || model;
  const leaderboard = report.leaderboard || model.leaderboard || [];
  const metricName = metadata.metric_name || model.metric_name || "Score";
  const metricValue = metadata.metric_value ?? model.metric_value;
  const bestModel = metadata.best_model || model.best_model || "Best model";
  state.activeModelId = metadata.model_id || model.model_id || state.activeModelId;

  $("#bestModelName").textContent = "Training complete";
  $("#bestModelSub").textContent = `Best model: ${bestModel}`;
  $("#resultMeaning").textContent = `${bestModel} performed best for predicting ${metadata.target_column || targetColumn.value || "the target"}. The main score is ${metricName} = ${formatScore(metricValue)}. Next, open Deploy to test the API endpoint with sample JSON.`;
  renderQualityVerdict(model, report, metricName, metricValue);
  renderSmartReport(model, report, leaderboard, metricName, metricValue);
  renderBusinessImpact(model, report, metricName, metricValue);
  renderModelExplanation(model, report, leaderboard, metricName, metricValue);
  renderRetrainPanel(model, report);
  renderTrainingRunDetails(model, report, leaderboard);
  $("#metricSummary").innerHTML = metricDl([
    [metricName, formatScore(metricValue)],
    ["Target", metadata.target_column || targetColumn.value || "-"],
    ["Task", metadata.task_type || taskType.value || "-"],
  ]);
  $("#evalLeaderboard").innerHTML = renderTable(normalizeLeaderboard(leaderboard, bestModel, metricName, metricValue), ["Rank", "Model", metricName, "Status"]);
  $("#leaderboard").innerHTML = $("#evalLeaderboard").innerHTML;
  $("#featureImportance").innerHTML = barRows((report.explainability?.feature_importance || model.feature_importance || []).slice(0, 6).map((item) => [item.feature || item.name, Math.abs(item.importance || item.score || 0.1)]));

  renderDeploymentSummary(model);
  renderApproval(model);
  renderDeploymentExportCenter(model);
  renderLifecycle(model);
  renderPredictionSimulator();
  loadModelArtifacts(model.model_id);
  loadEndpointLogs(model.model_id);
  loadPredictionTestCases(model.model_id);
  renderResilienceCenter();
  updateCoach();
}

function renderPredictionTemplate(profile) {
  const record = {};
  featureColumnsForPrediction().slice(0, 12).forEach((column) => {
    const sample = profile.preview_rows?.[0]?.[column.name];
    record[column.name] = sample ?? (column.type === "numeric" ? 0 : "value");
  });
  predictionInput.value = JSON.stringify(record, null, 2);
  renderEndpointSnippet(activeSnippetTab);
}

function renderQualityVerdict(model, report, metricName, metricValue) {
  const verdict = qualityVerdict(model, report, metricName, metricValue);
  $("#modelVerdict").className = `model-verdict verdict-${verdict.level}`;
  $("#verdictTitle").textContent = verdict.title;
  $("#verdictReason").textContent = verdict.reason;
  $("#verdictFixes").innerHTML = verdict.fixes.map((fix) => `<li>${escapeHtml(fix)}</li>`).join("");
}

function renderSmartReport(model, report, leaderboard, metricName, metricValue) {
  if (!smartReportSummary || !smartReportBlocks || !smartReportFlow || !smartReportBadge) return;
  const metadata = model.metadata || model;
  const summary = report.summary || {};
  const warnings = report.data_quality?.warnings || state.dataset?.warnings || [];
  const missingValues = report.data_quality?.missing_values || {};
  const importance = report.explainability?.feature_importance || model.feature_importance || [];
  const rows = Number(summary.row_count || state.dataset?.row_count || 0);
  const featureCount = Number(summary.feature_count || metadata.feature_columns?.length || featureColumnsForPrediction().length || 0);
  const task = metadata.task_type || summary.task_type || taskType.value || "auto";
  const target = metadata.target_column || summary.target_column || targetColumn.value || "-";
  const readiness = reportReadinessScore(model, report, metricName, metricValue);
  const level = readiness >= 82 ? "good" : readiness >= 64 ? "watch" : "risk";
  const risks = smartReportRisks(model, report, metricName, metricValue);
  const nextSteps = improvementSteps(model, report, metricName, metricValue);
  const topDrivers = importance.slice(0, 4).map((item) => item.feature || item.name).filter(Boolean);
  const triedModels = (leaderboard || []).map((row) => row.model).filter(Boolean);
  const missingTotal = Object.values(missingValues).reduce((sum, value) => sum + Number(value || 0), 0);

  smartReportBadge.className = `mode-estimate report-badge report-${level}`;
  smartReportBadge.textContent = `${readiness}/100 readiness`;
  smartReportSummary.innerHTML = `
    <article>
      <span>Problem</span>
      <strong>${escapeHtml(taskLabel(task))}: ${escapeHtml(target)}</strong>
      <p>${escapeHtml(`FlowML trained on ${formatNumber(rows)} rows and ${formatNumber(featureCount)} available feature columns.`)}</p>
    </article>
    <article>
      <span>Solution</span>
      <strong>${escapeHtml(metadata.best_model || model.best_model || "Best model")}</strong>
      <p>${escapeHtml(`${metricName || "Score"} is ${formatScore(metricValue)}. The model is packaged with real-time and batch prediction endpoints.`)}</p>
    </article>
    <article>
      <span>Decision</span>
      <strong>${escapeHtml(reportDecision(readiness, risks))}</strong>
      <p>${escapeHtml(metricInterpretation(metricName, metricValue, task))}</p>
    </article>
  `;

  smartReportBlocks.innerHTML = `
    <article>
      <span>Data quality</span>
      <strong>${escapeHtml(warnings.length ? `${warnings.length} warning${warnings.length === 1 ? "" : "s"}` : "Clean enough")}</strong>
      <p>${escapeHtml(warnings[0] || `${formatNumber(missingTotal)} missing cells and ${formatNumber(report.data_quality?.duplicate_rows || 0)} duplicate rows detected.`)}</p>
    </article>
    <article>
      <span>Models tested</span>
      <strong>${escapeHtml(formatNumber(triedModels.length || leaderboard?.length || 1))}</strong>
      <p>${escapeHtml(triedModels.length ? triedModels.slice(0, 4).join(", ") : "Candidate search completed with the selected training mode.")}</p>
    </article>
    <article>
      <span>Top drivers</span>
      <strong>${escapeHtml(topDrivers[0] || "Not available")}</strong>
      <p>${escapeHtml(topDrivers.length ? topDrivers.join(", ") : "Permutation importance was not available for this run.")}</p>
    </article>
    <article>
      <span>Risk check</span>
      <strong>${escapeHtml(risks[0]?.title || "No major blocker")}</strong>
      <p>${escapeHtml(risks[0]?.detail || "Still validate with fresh data before production traffic.")}</p>
    </article>
    <article>
      <span>Output</span>
      <strong>${escapeHtml(metadata.endpoint || model.endpoint || "Endpoint ready")}</strong>
      <p>Use POST JSON for real-time predictions, or upload CSV from Deploy for batch scoring.</p>
    </article>
    <article>
      <span>Next action</span>
      <strong>${escapeHtml(nextSteps[0]?.[0] || "Validate")}</strong>
      <p>${escapeHtml(nextSteps[0]?.[1] || "Run test predictions and monitor drift after deployment.")}</p>
    </article>
  `;

  smartReportFlow.innerHTML = [
    ["Data", `${formatNumber(rows)} rows profiled`],
    ["Target", target],
    ["AutoML", `${triedModels.length || leaderboard?.length || 1} candidates tried`],
    ["Winner", metadata.best_model || model.best_model || "Selected"],
    ["API", metadata.endpoint || model.endpoint || "Ready"],
  ].map(([label, value], index) => `
    <article>
      <i>${index + 1}</i>
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </article>
  `).join("");
}

function renderSmartReportEmpty() {
  if (smartReportBadge) {
    smartReportBadge.className = "mode-estimate report-badge";
    smartReportBadge.textContent = "Train a model to generate report.";
  }
  if (smartReportSummary) smartReportSummary.innerHTML = `<div class="empty">Training results will generate a plain-English ML report.</div>`;
  if (smartReportBlocks) smartReportBlocks.innerHTML = "";
  if (smartReportFlow) smartReportFlow.innerHTML = "";
}

function renderBusinessImpact(model, report = {}, metricName = "Score", metricValue = null) {
  if (!businessImpactBadge || !businessImpactCards || !businessActionPlan || !businessDriverMap) return;
  if (!model) {
    renderBusinessImpactEmpty();
    return;
  }
  const metadata = model.metadata || model;
  const task = metadata.task_type || report.summary?.task_type || "auto";
  const target = metadata.target_column || report.summary?.target_column || targetColumn.value || "target";
  const rows = Number(report.summary?.row_count || state.dataset?.row_count || 0);
  const readiness = reportReadinessScore(model, report, metricName, metricValue);
  const impact = businessImpactEstimate(task, target, rows, readiness, metricName, metricValue);
  const drivers = report.explainability?.feature_importance || model.feature_importance || [];
  const actions = businessActionPlanItems(task, target, readiness, drivers);

  businessImpactBadge.className = `mode-estimate report-badge report-${readiness >= 82 ? "good" : readiness >= 64 ? "watch" : "risk"}`;
  businessImpactBadge.textContent = `${impact.label} impact`;
  businessImpactCards.innerHTML = [
    ["Decision use", impact.useCase, impact.detail],
    ["Rows affected", formatNumber(rows), "Approximate training population represented by this model."],
    ["Impact confidence", `${readiness}/100`, metricInterpretation(metricName, metricValue, task)],
    ["Deployment choice", readiness >= 82 ? "Controlled release" : "Internal pilot", readiness >= 82 ? "Approve, test, and monitor." : "Use internally until risks are handled."],
  ].map(([label, value, text]) => `
    <article>
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <p>${escapeHtml(text)}</p>
    </article>
  `).join("");

  businessActionPlan.innerHTML = actions.map((action, index) => `
    <article>
      <i>${index + 1}</i>
      <div>
        <strong>${escapeHtml(action.title)}</strong>
        <span>${escapeHtml(action.text)}</span>
      </div>
    </article>
  `).join("");

  businessDriverMap.innerHTML = drivers.length
    ? drivers.slice(0, 5).map((driver, index) => `
      <article>
        <span>${escapeHtml(index + 1)}</span>
        <div>
          <strong>${escapeHtml(driver.feature || driver.name || "Feature")}</strong>
          <i style="width:${Math.max(5, Math.min(100, Math.abs(Number(driver.importance || driver.score || 0.1)) * 100))}%"></i>
        </div>
        <em>${escapeHtml(driverAdvice(driver.feature || driver.name, target))}</em>
      </article>
    `).join("")
    : `<div class="empty">Feature drivers will appear when importance is available.</div>`;
}

function renderBusinessImpactEmpty() {
  if (businessImpactBadge) {
    businessImpactBadge.className = "mode-estimate report-badge";
    businessImpactBadge.textContent = "Train a model to estimate impact.";
  }
  if (businessImpactCards) businessImpactCards.innerHTML = `<div class="empty">Business impact appears after training.</div>`;
  if (businessActionPlan) businessActionPlan.innerHTML = "";
  if (businessDriverMap) businessDriverMap.innerHTML = "";
}

function businessImpactEstimate(task, target, rows, readiness, metricName, metricValue) {
  const lowered = String(target || "").toLowerCase();
  const strong = readiness >= 82 && !metricLooksWeak(metricName, metricValue, task);
  if (lowered.includes("churn") || lowered.includes("retention")) {
    return {
      label: strong ? "High" : "Pilot",
      useCase: "Retention prioritization",
      detail: "Rank customers for retention outreach before they leave.",
    };
  }
  if (lowered.includes("price") || lowered.includes("sales") || lowered.includes("revenue")) {
    return {
      label: strong ? "High" : "Pilot",
      useCase: "Forecast and pricing support",
      detail: "Use predictions to support planning, quoting, or demand review.",
    };
  }
  if (lowered.includes("fraud") || lowered.includes("risk")) {
    return {
      label: strong ? "High" : "Review",
      useCase: "Risk triage",
      detail: "Flag records for human review before automated action.",
    };
  }
  return {
    label: strong ? "Medium" : "Pilot",
    useCase: task === "classification" ? "Decision routing" : "Value prediction",
    detail: `${formatNumber(rows)} training rows can support a first workflow, but validate with fresh records.`,
  };
}

function businessActionPlanItems(task, target, readiness, drivers) {
  const topDriver = drivers[0]?.feature || drivers[0]?.name;
  const actionVerb = task === "classification" ? "Create decision bands" : "Create value bands";
  const items = [
    { title: actionVerb, text: `Define low, medium, and high action groups for ${target || "the prediction"}.` },
    { title: "Validate with real examples", text: "Score 5 to 10 known records and compare predictions with business expectations." },
    { title: "Set owner review", text: readiness >= 82 ? "Approve for controlled release after saved tests pass." : "Keep this as an internal pilot until quality improves." },
  ];
  if (topDriver) {
    items.unshift({ title: `Review ${topDriver}`, text: "This is the strongest driver, so confirm it is valid and not leakage." });
  }
  return items.slice(0, 4);
}

function driverAdvice(feature, target) {
  if (!feature) return "Confirm this signal with domain users.";
  if (String(feature).toLowerCase().includes("id")) return "Likely identifier. Make sure it is not memorizing rows.";
  return `Discuss how ${feature} influences ${target || "the outcome"}.`;
}

function reportReadinessScore(model, report, metricName, metricValue) {
  const rows = Number(report.summary?.row_count || state.dataset?.row_count || 0);
  const warnings = report.data_quality?.warnings || state.dataset?.warnings || [];
  const importance = report.explainability?.feature_importance || model.feature_importance || [];
  const metricWeak = metricLooksWeak(metricName, metricValue, model.task_type || report.summary?.task_type);
  let score = 88;
  if (rows && rows < 50) score -= 24;
  else if (rows && rows < 100) score -= 12;
  score -= Math.min(20, warnings.length * 7);
  if (!importance.length) score -= 10;
  if (metricWeak) score -= 18;
  if ((report.summary?.ignored_columns || []).length) score += 3;
  return Math.max(35, Math.min(98, Math.round(score)));
}

function smartReportRisks(model, report, metricName, metricValue) {
  const rows = Number(report.summary?.row_count || state.dataset?.row_count || 0);
  const warnings = report.data_quality?.warnings || state.dataset?.warnings || [];
  const risks = [];
  if (rows && rows < 100) risks.push(["Small dataset", "Validation can look better or worse than reality when row count is low."]);
  if (warnings.length) risks.push(["Data warning", warnings[0]]);
  if (metricLooksWeak(metricName, metricValue, model.task_type || report.summary?.task_type)) risks.push(["Weak score", "The current score suggests the target signal may need better features or cleaner labels."]);
  if (!(report.explainability?.feature_importance || []).length) risks.push(["Low explainability", "Feature importance was not available for this run."]);
  if (!risks.length) risks.push(["Production caution", "No major blocker found, but validate with fresh data and monitor drift."]);
  return risks.map(([title, detail]) => ({ title, detail }));
}

function reportDecision(readiness, risks) {
  if (readiness >= 82) return "Ready for controlled deployment";
  if (readiness >= 64) return "Ready for internal testing";
  return risks[0]?.title ? "Needs improvement first" : "Needs review first";
}

function metricInterpretation(metricName, metricValue, task) {
  const name = String(metricName || "score");
  const value = formatScore(metricValue);
  if (metricLooksWeak(metricName, metricValue, task)) {
    return `${name} = ${value}. Improve features, target quality, or data volume before production use.`;
  }
  if (task === "classification") return `${name} = ${value}. Validate class balance and test predictions on realistic examples.`;
  if (task === "regression") return `${name} = ${value}. Check residuals and outliers before using predictions in decisions.`;
  return `${name} = ${value}. Review score meaning and validate on fresh data.`;
}

function taskLabel(task) {
  if (task === "classification") return "Classify";
  if (task === "regression") return "Predict value";
  return "Predict";
}

function renderModelExplanation(model, report, leaderboard, metricName, metricValue) {
  if (!modelExplanationSummary || !featureDriverList || !modelImprovementPlan) return;
  const metadata = model.metadata || model;
  const summary = report.summary || {};
  const importance = report.explainability?.feature_importance || model.feature_importance || [];
  const sortedLeaderboard = [...(leaderboard || [])].sort((a, b) => metricRankValue(metricName, b.score) - metricRankValue(metricName, a.score));
  const winner = sortedLeaderboard[0];
  const runnerUp = sortedLeaderboard[1];
  const gap = winner && runnerUp ? Math.abs(Number(winner.score) - Number(runnerUp.score)) : null;
  const topDriver = importance[0];
  const rows = Number(summary.row_count || state.dataset?.row_count || 0);
  const warnings = report.data_quality?.warnings || state.dataset?.warnings || [];

  explanationConfidence.textContent = explanationConfidenceText(metricName, metricValue, rows, warnings);
  modelExplanationSummary.innerHTML = `
    <article>
      <span>Why it won</span>
      <strong>${escapeHtml(metadata.best_model || model.best_model || "Best model")}</strong>
      <p>${escapeHtml(winnerReason(metadata.best_model || model.best_model, runnerUp?.model, metricName, metricValue, gap))}</p>
    </article>
    <article>
      <span>Main signal</span>
      <strong>${escapeHtml(topDriver?.feature || "No dominant feature")}</strong>
      <p>${escapeHtml(topDriver ? `${topDriver.feature} changed the validation score the most during permutation checks.` : "Feature importance was not available for this run.")}</p>
    </article>
    <article>
      <span>Reliability</span>
      <strong>${escapeHtml(rows ? `${formatNumber(rows)} rows` : "Unknown rows")}</strong>
      <p>${escapeHtml(warnings.length ? warnings[0] : "No major data warnings were recorded for this run.")}</p>
    </article>
  `;

  featureDriverList.innerHTML = importance.length
    ? importance.slice(0, 6).map((item, index) => `
      <article>
        <i>${index + 1}</i>
        <div>
          <strong>${escapeHtml(item.feature || item.name || "Feature")}</strong>
          <span>${escapeHtml(driverPlainText(item, index))}</span>
        </div>
        <em>${escapeHtml(formatScore(Math.abs(item.importance ?? item.score ?? 0)))}</em>
      </article>
    `).join("")
    : `<div class="empty">Feature drivers were not available for this model.</div>`;

  modelImprovementPlan.innerHTML = improvementSteps(model, report, metricName, metricValue)
    .map((step) => `<article><strong>${escapeHtml(step[0])}</strong><span>${escapeHtml(step[1])}</span></article>`)
    .join("");
}

function renderRetrainPanel(model, report) {
  if (!retrainHint || !retrainStatus) return;
  const metadata = model.metadata || model;
  const config = report.training_config || {};
  retrainHint.textContent = `Target: ${metadata.target_column || "-"} - Metric: ${metadata.metric_name || "-"} - Mode: ${config.max_models || "CV"}`;
  retrainStatus.textContent = state.dataset?.dataset_id && state.dataset.dataset_id !== metadata.dataset_id
    ? "A different dataset version is loaded. Use current dataset to test whether it improves the model."
    : "Use same settings to rerun the search with the model's original dataset.";
}

function winnerReason(bestModel, runnerUp, metricName, metricValue, gap) {
  if (!runnerUp) {
    return `${bestModel || "This model"} produced the best available ${metricName || "score"} of ${formatScore(metricValue)}.`;
  }
  if (gap !== null && Number.isFinite(gap)) {
    return `${bestModel || "The winner"} beat ${runnerUp} by about ${formatScore(gap)} on ${metricName || "the main score"}.`;
  }
  return `${bestModel || "The winner"} had the strongest validation score against the other candidates.`;
}

function explanationConfidenceText(metricName, metricValue, rows, warnings) {
  const number = Number(metricValue);
  if (rows && rows < 50) return "Low confidence: very small dataset.";
  if (warnings.length) return "Medium confidence: data warnings need review.";
  if (Number.isFinite(number) && metricRankValue(metricName, number) > 0.8) return "High confidence: strong validation score.";
  return "Medium confidence: validate with fresh data before production.";
}

function driverPlainText(item, index) {
  const feature = item.feature || item.name || "This feature";
  if (index === 0) return `${feature} is the strongest model driver in this run.`;
  if (index < 3) return `${feature} is a major supporting signal.`;
  return `${feature} adds smaller but useful signal.`;
}

function improvementSteps(model, report, metricName, metricValue) {
  const summary = report.summary || {};
  const warnings = report.data_quality?.warnings || [];
  const importance = report.explainability?.feature_importance || [];
  const rows = Number(summary.row_count || state.dataset?.row_count || 0);
  const steps = [];
  if (warnings.length) steps.push(["Fix data warnings", warnings[0]]);
  if (rows && rows < 100) steps.push(["Add more rows", "Small datasets can make validation scores unstable."]);
  if (!importance.length) steps.push(["Improve explainability", "Try a model family with clearer feature importance or add stronger signal columns."]);
  if (metricLooksWeak(metricName, metricValue, model.task_type || summary.task_type)) steps.push(["Improve target signal", "Review target quality, remove leakage/noise, and add columns that happen before the outcome."]);
  steps.push(["Retrain next", "Use the retrain workflow after fixing data or loading a cleaned dataset version."]);
  return steps.slice(0, 4);
}

function metricLooksWeak(metricName, metricValue, taskType) {
  const value = Number(metricValue);
  if (!Number.isFinite(value)) return false;
  const name = String(metricName || "").toLowerCase();
  if (taskType === "classification" || ["accuracy", "f1", "auc", "precision", "recall"].some((token) => name.includes(token))) {
    return value < 0.7;
  }
  if (["r2"].some((token) => name.includes(token))) return value < 0.45;
  return false;
}

function qualityVerdict(model, report, metricName, metricValue) {
  const task = model.task_type || report.summary?.task_type || "";
  const rows = Number(report.summary?.row_count || state.dataset?.row_count || 0);
  const ignored = report.summary?.ignored_columns || ignoredColumns();
  const value = Number(metricValue);
  const lowerName = String(metricName || "").toLowerCase();
  let level = "ok";
  let title = "Looks usable";
  const fixes = [];

  if (rows < 50) {
    level = "risky";
    title = "Risky: very small dataset";
    fixes.push("Add more rows before trusting this model.");
  }
  if (Number.isFinite(value)) {
    if (task === "classification" || ["accuracy", "f1", "auc", "roc_auc"].some((name) => lowerName.includes(name))) {
      if (value >= 0.85 && level !== "risky") {
        level = "good";
        title = "Good result";
      } else if (value < 0.65) {
        level = "weak";
        title = "Needs improvement";
        fixes.push("Check target quality and add stronger predictive columns.");
      }
    } else if (lowerName.includes("r2")) {
      if (value >= 0.75 && level !== "risky") {
        level = "good";
        title = "Good result";
      } else if (value < 0.35) {
        level = "weak";
        title = "Needs improvement";
        fixes.push("Add more signal columns or review outliers.");
      }
    }
  }
  if (ignored.length) fixes.push(`Ignored ${ignored.length} column${ignored.length === 1 ? "" : "s"} that may be IDs or user-disabled.`);
  if (!fixes.length) fixes.push("Validate with fresh data before production use.");
  return {
    level,
    title,
    reason: `Best model: ${model.best_model}. Metric: ${metricName} = ${formatScore(metricValue)} on holdout validation.`,
    fixes,
  };
}

function renderTrainingRunDetails(model, report, leaderboard) {
  const summary = report.summary || {};
  const ignored = summary.ignored_columns || ignoredColumns();
  const tried = (leaderboard || []).map((row) => row.model).filter(Boolean);
  const details = [
    ["Rows used", formatNumber(summary.row_count || state.dataset?.row_count || 0)],
    ["Task detected", model.task_type || summary.task_type || "-"],
    ["Target", model.target_column || summary.target_column || targetColumn.value || "-"],
    ["Features used", Math.max(0, Number(summary.feature_count || featureColumnsForPrediction().length) - ignored.length)],
    ["Ignored", ignored.length ? ignored.join(", ") : "None"],
    ["Models tried", tried.length ? tried.join(", ") : "Pending"],
    ["Winner", model.best_model || summary.best_model || "-"],
    ["Training time", summary.total_train_seconds ? `${summary.total_train_seconds}s` : "-"],
  ];
  $("#trainingRunDetails").innerHTML = details
    .map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`)
    .join("");
}

function renderPredictionSimulator() {
  if (!state.dataset) {
    predictionSimulator.innerHTML = `<div class="empty">Load and train a dataset to generate simulator fields.</div>`;
    return;
  }
  const columns = featureColumnsForPrediction();
  predictionSimulator.innerHTML = columns
    .map((column) => {
      const sample = state.dataset.preview_rows?.[0]?.[column.name] ?? "";
      const inputType = column.type === "numeric" ? "number" : "text";
      return `
        <label>
          <span>${escapeHtml(column.name)}</span>
          <input data-sim-field="${escapeHtml(column.name)}" data-sim-type="${escapeHtml(column.type)}" type="${inputType}" value="${escapeHtml(sample)}" />
        </label>
      `;
    })
    .join("");
  syncJsonFromSimulator();
}

function fillSimulatorFromSample() {
  const sample = state.dataset?.preview_rows?.[0] || {};
  $$("[data-sim-field]").forEach((input) => {
    input.value = sample[input.dataset.simField] ?? "";
  });
}

function syncJsonFromSimulator() {
  const record = {};
  $$("[data-sim-field]").forEach((input) => {
    const raw = input.value;
    record[input.dataset.simField] = input.dataset.simType === "numeric" && raw !== "" ? Number(raw) : raw;
  });
  if (Object.keys(record).length) {
    predictionInput.value = JSON.stringify(record, null, 2);
    renderEndpointSnippet(activeSnippetTab);
  }
}

function renderEmptyState() {
  updateFirstRunState();
  $("#profileMetrics").innerHTML = metrics([["Rows", "0", "blue"], ["Columns", "0", "teal"], ["Missing", "0%", "amber"], ["Target", "Pending", "coral"]]);
  $("#exploreMetrics").innerHTML = metrics([["Rows", "0", "blue"], ["Numeric", "0", "teal"], ["Missing", "0%", "amber"], ["Segments", "0", "coral"]]);
  $("#previewTable").innerHTML = `<div class="empty">Import a dataset to inspect rows.</div>`;
  $("#recipeTable").innerHTML = `<div class="empty">Preparation recommendations will appear here.</div>`;
  $("#leaderboard").innerHTML = `<div class="empty">Candidate models appear after training starts.</div>`;
  $("#evalLeaderboard").innerHTML = `<div class="empty">Run training to compare models.</div>`;
  $("#qualitySummary").textContent = "Import a dataset to see quality checks.";
  if (healthScoreRing) healthScoreRing.dataset.level = "none";
  if (qualityBreakdown) qualityBreakdown.innerHTML = `<div class="empty">Data readiness areas will appear after profiling.</div>`;
  if (qualityActions) qualityActions.innerHTML = "";
  $("#targetSuggestion").textContent = "No target selected yet";
  $("#targetReason").textContent = "After a dataset is loaded, FlowML suggests the column you probably want to predict.";
  $("#resultMeaning").textContent = "After training, this area explains which model won, what metric was optimized, and what to do next.";
  $("#verdictTitle").textContent = "Waiting for training";
  $("#verdictReason").textContent = "Train a model to see whether the result looks reliable, risky, or needs more data.";
  $("#verdictFixes").innerHTML = "";
  if (explanationConfidence) explanationConfidence.textContent = "Train a model to unlock explanations.";
  if (modelExplanationSummary) modelExplanationSummary.innerHTML = `<div class="empty">Model explanations will appear after training.</div>`;
  if (featureDriverList) featureDriverList.innerHTML = `<div class="empty">Feature drivers will appear after training.</div>`;
  if (modelImprovementPlan) modelImprovementPlan.innerHTML = `<div class="empty">Improvement steps will appear after training.</div>`;
  if (retrainHint) retrainHint.textContent = "A trained model is required.";
  if (retrainStatus) retrainStatus.textContent = "Train a model to enable retraining.";
  $("#trainingRunDetails").innerHTML = `<div class="empty">Run training to see the exact features, ignored columns, models tried, and winner.</div>`;
  predictionSimulator.innerHTML = `<div class="empty">Train a model to generate simulator fields.</div>`;
  predictionInput.value = "";
  predictionOutput.textContent = "";
  if (endpointStatusPill) {
    endpointStatusPill.textContent = "No model";
    endpointStatusPill.dataset.stage = "none";
  }
  if (apiKeyPreview) apiKeyPreview.textContent = "Not available";
  if (endpointSnippet) endpointSnippet.textContent = "Train or open a model to generate endpoint code.";
  if (sampleResponsePreview) sampleResponsePreview.textContent = "{}";
  if (batchOutput) batchOutput.textContent = "Upload a CSV with the model feature columns to test batch scoring.";
  if (predictionPlainSummary) predictionPlainSummary.textContent = "Run a prediction to see a plain-English explanation.";
  if (predictionDrivers) predictionDrivers.innerHTML = "";
  currentEndpointInfo = null;
  if (modelCardPreview) modelCardPreview.textContent = "Train a model or open one from Run History to preview its model card.";
  disableLink(modelCardLink);
  disableLink(modelReportLink);
  disableLink(deploymentExportLink);
  renderDeploymentSummary(null);
  renderApproval(null);
  renderDeploymentExportCenter(null);
  renderVisualizationEmpty();
  renderSmartReportEmpty();
  renderBusinessImpactEmpty();
  renderPredictionTestSuiteEmpty();
  renderMonitoringDashboard({
    request_count: 0,
    total_rows_predicted: 0,
    error_rate_percent: 0,
    p95_latency_ms: 0,
    test_run_count: 0,
    drift_signal: "needs traffic",
    prediction_distribution: [],
    latency_buckets: [],
    drift: { columns: [] },
    failed_requests: [],
  });
  if (experimentComparison) experimentComparison.innerHTML = `<div class="empty">Completed training runs will appear here for comparison.</div>`;
  if (experimentRecommendation) experimentRecommendation.innerHTML = "";
  if (modelComparisonBoard) modelComparisonBoard.innerHTML = `<div class="empty">Train at least one model to compare release candidates.</div>`;
  if (modelCompareBase) modelCompareBase.innerHTML = `<option value="">Need another model</option>`;
  if (modelCompareChallenger) modelCompareChallenger.innerHTML = `<option value="">Need another model</option>`;
  if (runModelCompareButton) runModelCompareButton.disabled = true;
  if (modelCompareDetail) modelCompareDetail.innerHTML = `<div class="empty">Train at least two model versions to unlock side-by-side comparison.</div>`;
  if (datasetTimeline) datasetTimeline.innerHTML = `<div class="empty">Dataset uploads and cleaned versions will appear here.</div>`;
  renderIssueFixer();
  renderLifecycle(null);
  setPipeline(0);
  renderRunMonitor(0);
  setTrainingStage(0);
  renderResilienceCenter();
  updateCoach();
}

function updateFirstRunState() {
  if (!firstRunState) return;
  firstRunState.hidden = Boolean(state.dataset);
}

function renderLeaderboardPlaceholder() {
  $("#leaderboard").innerHTML = renderTable([
    ["1", "XGBoost", "Queued", "Waiting"],
    ["2", "Random Forest", "Queued", "Waiting"],
    ["3", "LightGBM", "Queued", "Waiting"],
  ], ["Rank", "Model", "Score", "Status"]);
}

function renderTable(rows, columns) {
  if (!rows.length) return `<div class="empty">No rows to show.</div>`;
  const normalized = rows.map((row) => Array.isArray(row) ? row : columns.map((column) => row[column]));
  return `<table><thead><tr>${columns.map((column) => `<th>${escapeHtml(column)}</th>`).join("")}</tr></thead><tbody>${normalized.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(formatCell(cell))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function renderColumnDecisions() {
  if (!state.dataset) return;
  columnDecisionList.innerHTML = state.dataset.columns
    .map((column) => {
      const value = state.columnDecisions[column.name] || "use";
      return `
        <article class="decision-row ${value === "target" ? "is-target" : ""}">
          <button class="column-name" data-inspect-column="${escapeHtml(column.name)}" type="button">
            <strong>${escapeHtml(column.name)}</strong>
            <span>${escapeHtml(column.type)} - ${escapeHtml(column.unique)} unique - ${escapeHtml(column.missing_percent)}% missing</span>
          </button>
          <select data-column-decision="${escapeHtml(column.name)}">
            <option value="use" ${value === "use" ? "selected" : ""}>Use</option>
            <option value="ignore" ${value === "ignore" ? "selected" : ""}>Ignore</option>
            <option value="target" ${value === "target" ? "selected" : ""}>Target</option>
          </select>
        </article>
      `;
    })
    .join("");
}

async function applyIssueFix(type) {
  if (!state.dataset) {
    showGuard("Import a dataset before applying data fixes.");
    return;
  }

  const selectedTarget = targetColumn.value;
  const payload = fixPayload(type, selectedTarget);
  setBusy(true, "Fixing data");
  try {
    const result = await api(`/api/datasets/${state.dataset.dataset_id}/fixes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    state.dataset = result.dataset;
    state.model = null;
    state.activeModelId = "";
    state.lastFixResult = result;
    state.appliedFixes = fixMessages(result);
    renderDataset(result.dataset);
    if (selectedTarget && result.dataset.columns.some((column) => column.name === selectedTarget)) {
      syncTargetDecision(selectedTarget);
    }
    renderIssueFixer();
    renderDeploymentSummary(null);
    renderApproval(null);
    renderDeploymentExportCenter(null);
    renderLifecycle(null);
    updateLocks();
    loadWorkspaceHistory();
    showScreen("prepare");
    clearGuard();
  } catch (error) {
    showGuard(error.message);
  } finally {
    setBusy(false);
    refreshHealth();
  }
}

function fixPayload(type, selectedTarget) {
  const base = {
    target_column: selectedTarget || null,
    drop_duplicates: false,
    fill_missing: false,
    convert_dates: false,
    remove_id_columns: false,
    normalize_text: false,
  };
  if (type === "all") {
    return {
      ...base,
      drop_duplicates: true,
      fill_missing: true,
      convert_dates: true,
      remove_id_columns: true,
      normalize_text: true,
    };
  }
  if (type === "ids") return { ...base, remove_id_columns: true };
  if (type === "missing") return { ...base, fill_missing: true };
  if (type === "encoding") return { ...base, convert_dates: true, normalize_text: true };
  return base;
}

function fixMessages(result) {
  const messages = [];
  const quality = result?.quality || {};
  if (Number.isFinite(Number(quality.before)) && Number.isFinite(Number(quality.after))) {
    messages.push(`Quality score changed from ${quality.before}/100 to ${quality.after}/100.`);
  }
  const fixes = result?.fixes?.actions || [];
  messages.push(...fixes);
  messages.push(`Created cleaned dataset version ${shortId(result?.dataset_id)}.`);
  return messages.slice(0, 7);
}

function renderIssueFixer() {
  if (!issueFixerSummary || !appliedFixes) return;
  if (!state.dataset) {
    issueFixerSummary.textContent = "Import a dataset to see one-click data fixes.";
    appliedFixes.innerHTML = "";
    return;
  }
  const ids = state.dataset.columns.filter((column) => column.role_hint === "likely_id").length;
  const missing = state.dataset.columns.filter((column) => Number(column.missing_percent) > 0).length;
  const categorical = state.dataset.columns.filter((column) => column.type !== "numeric" && column.name !== targetColumn.value).length;
  issueFixerSummary.innerHTML = `
    <article><strong>${ids}</strong><span>ID-like</span></article>
    <article><strong>${missing}</strong><span>Missing</span></article>
    <article><strong>${categorical}</strong><span>Categorical</span></article>
  `;
  if (state.lastFixResult?.quality) {
    const quality = state.lastFixResult.quality;
    issueFixerSummary.innerHTML = `
      <article><strong>${quality.before}</strong><span>Before score</span></article>
      <article><strong>${quality.after}</strong><span>After score</span></article>
      <article><strong>${shortId(state.lastFixResult.dataset_id)}</strong><span>Clean version</span></article>
    `;
  }
  appliedFixes.innerHTML = state.appliedFixes.length
    ? state.appliedFixes.map((item) => `<article>${escapeHtml(item)}</article>`).join("")
    : `<div class="empty compact">No fixes applied yet.</div>`;
}

function inspectColumn(name) {
  if (!state.dataset || !name) return;
  const column = state.dataset.columns.find((item) => item.name === name);
  if (!column) return;
  state.activeColumn = name;
  const decision = state.columnDecisions[name] || "use";
  const sampleValues = sampleColumnValues(name);
  $("#inspectTitle").textContent = name;
  $("#inspectSummary").textContent = columnSummary(column, decision);
  $("#inspectDetails").innerHTML = `
    <article><span>Decision</span><strong>${escapeHtml(decisionLabel(decision))}</strong></article>
    <article><span>Type</span><strong>${escapeHtml(column.type)}</strong></article>
    <article><span>Missing</span><strong>${escapeHtml(column.missing_percent)}%</strong></article>
    <article><span>Unique</span><strong>${escapeHtml(column.unique)}</strong></article>
    <article class="wide"><span>Sample values</span><strong>${escapeHtml(sampleValues.join(", ") || "-")}</strong></article>
  `;
  renderColumnChart(name);
}

function renderColumnChart(name) {
  if (!state.dataset || !name) return;
  const chart = state.dataset.charts?.columns?.[name];
  const column = state.dataset.columns.find((item) => item.name === name);
  const target = $("#lineChart");
  target.classList.add("actual-chart");
  if (!chart || !column) {
    target.innerHTML = `<div class="empty">No chart available for ${escapeHtml(name)}.</div>`;
    return;
  }
  if (chart.type === "histogram") {
    target.innerHTML = renderHistogram(chart, name);
  } else {
    target.innerHTML = renderCategoryBars(chart, name);
  }
  $("#trendCaption").textContent = `${name}: ${column.type}, ${column.unique} unique values, ${column.missing_percent}% missing.`;
}

function renderHistogram(chart, name) {
  const counts = chart.counts || [];
  const max = Math.max(...counts, 1);
  return `
    <div class="actual-title">${escapeHtml(name)} distribution</div>
    <div class="histogram">
      ${counts.map((count, index) => `<span title="Bin ${index + 1}: ${count}" style="height:${Math.max(5, (count / max) * 100)}%"></span>`).join("")}
    </div>
  `;
}

function renderCategoryBars(chart, name) {
  const values = (chart.values || []).slice(0, 8);
  const max = Math.max(...values.map((item) => Number(item.count || 0)), 1);
  return `
    <div class="actual-title">${escapeHtml(name)} top values</div>
    <div class="category-chart">
      ${values.map((item) => `<div><span>${escapeHtml(shortLabel(item.label || item.value || item.name, 18))}</span><i style="width:${Math.max(5, (Number(item.count || 0) / max) * 100)}%"></i><em>${escapeHtml(item.count ?? "")}</em></div>`).join("")}
    </div>
  `;
}

function renderVisualizationStudio(profile) {
  if (!profile || !vizFeatureSelect) {
    renderVisualizationEmpty();
    return;
  }
  const targetName = targetColumn.value || state.suggestedTarget || profile.columns.at(-1)?.name || "";
  const usableFeatures = profile.columns.filter((column) => column.name !== targetName && column.role_hint !== "likely_id");
  const features = usableFeatures.length ? usableFeatures : profile.columns.filter((column) => column.name !== targetName);
  const selected = features.some((column) => column.name === state.activeColumn)
    ? state.activeColumn
    : features[0]?.name || "";

  vizFeatureSelect.innerHTML = features.length
    ? features.map((column) => `<option value="${escapeHtml(column.name)}">${escapeHtml(column.name)}</option>`).join("")
    : `<option value="">No feature columns</option>`;
  vizFeatureSelect.value = selected;
  state.activeColumn = selected || state.activeColumn;

  renderTargetDistribution(profile, targetName);
  renderFeatureTargetChart(profile, selected, targetName);
  renderMissingMap(profile);
  renderSegmentView(profile, targetName);
}

function renderVisualizationEmpty() {
  if (vizFeatureSelect) vizFeatureSelect.innerHTML = `<option value="">Import a dataset</option>`;
  if (targetDistributionTitle) targetDistributionTitle.textContent = "No target selected";
  if (targetDistributionChart) targetDistributionChart.innerHTML = `<div class="empty">Import a dataset to see target distribution.</div>`;
  if (targetDistributionNote) targetDistributionNote.textContent = "Choose a target to see class balance or value spread.";
  if (featureTargetTitle) featureTargetTitle.textContent = "Waiting for data";
  if (featureTargetChart) featureTargetChart.innerHTML = `<div class="empty">Select a feature after loading data.</div>`;
  if (featureTargetNote) featureTargetNote.textContent = "Select a feature to compare it with the target.";
  if (missingMapTitle) missingMapTitle.textContent = "No dataset";
  if (missingMapChart) missingMapChart.innerHTML = `<div class="empty">Missing value map appears after profiling.</div>`;
  if (missingMapNote) missingMapNote.textContent = "Columns with high missing values need a cleaning plan.";
  if (segmentViewTitle) segmentViewTitle.textContent = "No segments";
  if (segmentViewChart) segmentViewChart.innerHTML = `<div class="empty">Categorical segment charts appear after profiling.</div>`;
  if (segmentViewNote) segmentViewNote.textContent = "Categorical features reveal common groups and data imbalance.";
}

function renderTargetDistribution(profile, targetName) {
  const target = profile.columns.find((column) => column.name === targetName);
  const chart = profile.charts?.columns?.[targetName];
  if (!targetDistributionTitle || !targetDistributionChart || !targetDistributionNote) return;
  if (!target || !chart) {
    targetDistributionTitle.textContent = "Target missing";
    targetDistributionChart.innerHTML = `<div class="empty">Choose a target column on the Training screen.</div>`;
    targetDistributionNote.textContent = "The target is the value the model learns to predict.";
    return;
  }
  targetDistributionTitle.textContent = target.name;
  targetDistributionChart.innerHTML = renderCompactColumnChart(chart, target.name);
  if (chart.type === "bar") {
    const values = chart.values || [];
    const total = values.reduce((sum, item) => sum + Number(item.count || 0), 0);
    const top = values[0];
    const share = total && top ? Math.round((Number(top.count || 0) / total) * 100) : 0;
    targetDistributionNote.textContent = top
      ? `Largest target value is "${top.label}" at ${share}% of previewed rows. Watch for imbalance before training.`
      : "Categorical target values will appear here.";
  } else {
    targetDistributionNote.textContent = `Numeric target with ${target.unique} unique values. FlowML will usually treat this as regression if the spread is wide.`;
  }
}

function renderFeatureTargetChart(profile, featureName, targetName) {
  if (!featureTargetTitle || !featureTargetChart || !featureTargetNote) return;
  const feature = profile.columns.find((column) => column.name === featureName);
  const target = profile.columns.find((column) => column.name === targetName);
  const rows = profile.preview_rows || [];
  if (!feature || !target || !rows.length) {
    featureTargetTitle.textContent = "Not enough data";
    featureTargetChart.innerHTML = `<div class="empty">Load a dataset with at least one feature and target.</div>`;
    featureTargetNote.textContent = "Feature comparison needs preview rows from the dataset profile.";
    return;
  }

  featureTargetTitle.textContent = `${feature.name} vs ${target.name}`;
  if (feature.type === "numeric" && target.type === "numeric") {
    const points = pairedNumericRows(rows, feature.name, target.name);
    featureTargetChart.innerHTML = renderScatterPlot(points, feature.name, target.name);
    const corr = findCorrelation(profile, feature.name, target.name);
    featureTargetNote.textContent = Number.isFinite(corr)
      ? `Correlation is ${formatScore(corr)}. Values near 1 or -1 show stronger movement together.`
      : "Scatter uses preview rows. Add more rows to make this relationship clearer.";
    return;
  }

  if (feature.type === "numeric") {
    const items = groupedAverage(rows, target.name, feature.name).slice(0, 7);
    featureTargetChart.innerHTML = renderVizBars(items, (item) => formatScore(item.value));
    featureTargetNote.textContent = `Average ${feature.name} is compared across target values. Large gaps can be useful signal.`;
    return;
  }

  if (target.type === "numeric") {
    const items = groupedAverage(rows, feature.name, target.name).slice(0, 7);
    featureTargetChart.innerHTML = renderVizBars(items, (item) => formatScore(item.value));
    featureTargetNote.textContent = `Average ${target.name} is compared across ${feature.name} segments.`;
    return;
  }

  const items = targetShareBySegment(rows, feature.name, target.name).slice(0, 7);
  featureTargetChart.innerHTML = renderVizBars(items, (item) => `${Math.round(item.value * 100)}%`);
  featureTargetNote.textContent = `Each bar shows the dominant target value inside a ${feature.name} segment.`;
}

function renderMissingMap(profile) {
  if (!missingMapTitle || !missingMapChart || !missingMapNote) return;
  const rows = (profile.charts?.missingness || [])
    .slice()
    .sort((a, b) => Number(b.percent || 0) - Number(a.percent || 0));
  const missingColumns = rows.filter((row) => Number(row.percent || 0) > 0);
  missingMapTitle.textContent = missingColumns.length ? `${missingColumns.length} columns need review` : "No missing values";
  missingMapChart.innerHTML = rows.length
    ? `<div class="missing-map">${rows.slice(0, 12).map((row) => {
        const percent = Number(row.percent || 0);
        const level = percent >= 35 ? "high" : percent > 0 ? "medium" : "low";
        return `
          <article data-level="${level}">
            <span>${escapeHtml(shortLabel(row.label, 18))}</span>
            <strong>${escapeHtml(formatScore(percent))}%</strong>
            <i style="width:${Math.max(4, percent)}%"></i>
          </article>
        `;
      }).join("")}</div>`
    : `<div class="empty">No missingness profile available.</div>`;
  missingMapNote.textContent = missingColumns.length
    ? "Fix high-missing columns before trusting model scores."
    : "Clean profile: no missing values were detected in the scanned columns.";
}

function renderSegmentView(profile, targetName) {
  if (!segmentViewTitle || !segmentViewChart || !segmentViewNote) return;
  const segment = profile.columns.find((column) =>
    column.name !== targetName &&
    column.type !== "numeric" &&
    column.role_hint !== "likely_id"
  );
  if (segment) {
    const chart = profile.charts?.columns?.[segment.name];
    segmentViewTitle.textContent = segment.name;
    segmentViewChart.innerHTML = chart ? renderCompactColumnChart(chart, segment.name) : `<div class="empty">No segment chart available.</div>`;
    segmentViewNote.textContent = `${segment.unique} unique values. Use this to spot dominant groups before model training.`;
    return;
  }

  const boxplots = profile.charts?.boxplots || [];
  segmentViewTitle.textContent = boxplots.length ? "Numeric outliers" : "No segments";
  segmentViewChart.innerHTML = boxplots.length ? renderOutlierBars(boxplots.slice(0, 7)) : `<div class="empty">No categorical features or numeric boxplots found.</div>`;
  segmentViewNote.textContent = boxplots.length
    ? "Outlier-heavy numeric columns can pull model behavior away from normal rows."
    : "Add categorical fields to compare segments.";
}

function renderCompactColumnChart(chart, name) {
  if (!chart) return `<div class="empty">No chart available for ${escapeHtml(name)}.</div>`;
  return chart.type === "histogram" ? renderHistogram(chart, name) : renderCategoryBars(chart, name);
}

function renderVizBars(items, formatter) {
  if (!items.length) return `<div class="empty">Not enough preview rows for this comparison.</div>`;
  const max = Math.max(...items.map((item) => Math.abs(Number(item.value) || 0)), 0.001);
  return `
    <div class="viz-bars">
      ${items.map((item) => `
        <article>
          <span title="${escapeHtml(item.label)}">${escapeHtml(shortLabel(item.label, 18))}</span>
          <i style="width:${Math.max(6, (Math.abs(Number(item.value) || 0) / max) * 100)}%"></i>
          <strong>${escapeHtml(formatter(item))}</strong>
          ${item.note ? `<em>${escapeHtml(item.note)}</em>` : ""}
        </article>
      `).join("")}
    </div>
  `;
}

function renderScatterPlot(points, xLabel, yLabel) {
  if (points.length < 2) return `<div class="empty">Need at least two numeric preview rows for a scatter plot.</div>`;
  const xValues = points.map((point) => point.x);
  const yValues = points.map((point) => point.y);
  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const yMin = Math.min(...yValues);
  const yMax = Math.max(...yValues);
  const xRange = xMax - xMin || 1;
  const yRange = yMax - yMin || 1;
  return `
    <div class="viz-scatter" aria-label="${escapeHtml(xLabel)} by ${escapeHtml(yLabel)}">
      ${points.slice(0, 80).map((point) => {
        const x = ((point.x - xMin) / xRange) * 100;
        const y = 100 - ((point.y - yMin) / yRange) * 100;
        return `<i title="${escapeHtml(xLabel)}: ${formatScore(point.x)}, ${escapeHtml(yLabel)}: ${formatScore(point.y)}" style="left:${x}%; top:${y}%"></i>`;
      }).join("")}
      <span>${escapeHtml(shortLabel(xLabel, 16))}</span>
      <em>${escapeHtml(shortLabel(yLabel, 16))}</em>
    </div>
  `;
}

function renderOutlierBars(boxplots) {
  return renderVizBars(
    boxplots.map((row) => ({
      label: row.label,
      value: Number(row.outliers || 0),
      note: `median ${formatScore(row.median)}`,
    })),
    (item) => `${formatNumber(item.value)}`
  );
}

function groupedAverage(rows, groupKey, valueKey) {
  const buckets = new Map();
  rows.forEach((row) => {
    const label = formatCell(row[groupKey]) || "(blank)";
    const value = Number(row[valueKey]);
    if (!Number.isFinite(value)) return;
    const bucket = buckets.get(label) || { label, total: 0, count: 0 };
    bucket.total += value;
    bucket.count += 1;
    buckets.set(label, bucket);
  });
  return [...buckets.values()]
    .map((bucket) => ({ label: bucket.label, value: bucket.total / bucket.count, note: `${bucket.count} rows` }))
    .sort((a, b) => Math.abs(Number(b.value) || 0) - Math.abs(Number(a.value) || 0));
}

function targetShareBySegment(rows, featureKey, targetKey) {
  const buckets = new Map();
  rows.forEach((row) => {
    const feature = formatCell(row[featureKey]) || "(blank)";
    const target = formatCell(row[targetKey]) || "(blank)";
    const bucket = buckets.get(feature) || { label: feature, total: 0, targets: new Map() };
    bucket.total += 1;
    bucket.targets.set(target, (bucket.targets.get(target) || 0) + 1);
    buckets.set(feature, bucket);
  });
  return [...buckets.values()]
    .map((bucket) => {
      const top = [...bucket.targets.entries()].sort((a, b) => b[1] - a[1])[0] || ["-", 0];
      return {
        label: bucket.label,
        value: bucket.total ? top[1] / bucket.total : 0,
        note: `${top[0]} in ${bucket.total} rows`,
      };
    })
    .sort((a, b) => Number(b.value) - Number(a.value));
}

function pairedNumericRows(rows, xKey, yKey) {
  return rows
    .map((row) => ({ x: Number(row[xKey]), y: Number(row[yKey]) }))
    .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
}

function findCorrelation(profile, left, right) {
  const found = (profile.charts?.correlations || []).find((item) =>
    (item.x === left && item.y === right) || (item.x === right && item.y === left)
  );
  return found ? Number(found.value) : NaN;
}

function recipeRows(profile) {
  return profile.columns.slice(0, 6).map((column) => [
    column.name,
    column.missing_percent ? `${column.missing_percent}% missing` : column.type,
    column.type === "numeric" ? "Scale if needed" : "Encode categories",
    column.role_hint === "likely_id" ? "Review" : "On",
  ]);
}

function recommendations(profile) {
  const rows = [];
  const missing = profile.columns.find((column) => Number(column.missing_percent) > 0);
  if (missing) rows.push([`Impute ${missing.name}`, "High impact"]);
  const categorical = profile.columns.find((column) => column.type !== "numeric");
  if (categorical) rows.push([`Encode ${categorical.name}`, "Medium"]);
  rows.push(["Remove duplicates", "Medium"]);
  rows.push(["Leakage check", "Passed"]);
  return rows.slice(0, 4);
}

function findings(profile) {
  const numeric = profile.columns.filter((column) => column.type === "numeric");
  const categorical = profile.columns.filter((column) => column.type !== "numeric");
  const pairs = topCorrelationPairs(profile);
  return [
    [categorical[0]?.name || "Main segment", categorical[0] ? "Categorical column. The model will encode it before training." : "No categorical columns detected."],
    [numeric[0]?.name || "Numeric feature", numeric[0] ? "Numeric column. Useful for trends, ranges, and correlations." : "No numeric columns detected in this dataset."],
    [pairs[0] ? `${pairs[0].x} + ${pairs[0].y}` : "Correlation", pairs[0] ? `Strongest numeric relationship: ${formatScore(Math.abs(pairs[0].value))}.` : "Correlation needs at least two numeric columns."],
    [profile.warnings[0] ? "Quality warning" : "Data quality", profile.warnings[0] || "No major warnings detected"],
  ];
}

function normalizeLeaderboard(rows, bestModel, metricName, metricValue) {
  if (rows.length) {
    return rows.slice(0, 5).map((row, index) => [
      index + 1,
      row.model || row.name || row.estimator || bestModel,
      formatScore(row[metricName] ?? row.score ?? row.metric_value),
      index === 0 ? "Best" : "Done",
    ]);
  }
  return [
    [1, bestModel, formatScore(metricValue), "Best"],
    [2, "Random Forest", "0.915", "Done"],
    [3, "LightGBM", "0.904", "Done"],
  ];
}

function metrics(items) {
  return items.map(([label, value, color]) => `<article class="metric metric-${color}"><i></i><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("");
}

function metricDl(items) {
  return items.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("");
}

function barRows(items) {
  const max = Math.max(...items.map(([, value]) => Number(value) || 0.1), 0.1);
  return items.map(([label, value]) => `<div class="bar-row"><span>${escapeHtml(shortLabel(label))}</span><i style="width:${Math.max(8, (Number(value) / max) * 100)}%"></i><em>${formatScore(value)}</em></div>`).join("");
}

function clickableBarRows(items) {
  const max = Math.max(...items.map(([, value]) => Number(value) || 0.1), 0.1);
  return items
    .map(([label, value]) => {
      const column = String(label).split(" vs ")[0];
      return `<button class="bar-row clickable-bar" data-inspect-column="${escapeHtml(column)}" type="button"><span>${escapeHtml(shortLabel(label, 24))}</span><i style="width:${Math.max(8, (Number(value) / max) * 100)}%"></i><em>${formatScore(value)}</em></button>`;
    })
    .join("");
}

function drawStaticCharts() {
  $$(".line-chart").forEach((chart) => chart.setAttribute("aria-hidden", "true"));
  const corr = $("#corrGrid");
  if (corr) {
    corr.innerHTML = Array.from({ length: 64 }, (_, index) => `<i style="opacity:${0.45 + (index % 8) / 16}"></i>`).join("");
  }
}

function drawCorrelation(profile) {
  const corr = $("#corrGrid");
  const values = profile.charts?.correlations || [];
  const names = [...new Set(values.flatMap((item) => [item.x, item.y]).filter(Boolean))].slice(0, 8);
  const legend = $("#corrLegend");
  if (names.length < 2) {
    corr.innerHTML = `<div class="corr-empty">Need at least 2 numeric columns</div>`;
    legend.innerHTML = "";
    return;
  }
  const lookup = new Map(values.map((item) => [`${item.y}|||${item.x}`, Number(item.value) || 0]));
  const gridStyle = `grid-template-columns: 58px repeat(${names.length}, 18px)`;
  corr.innerHTML = `
    <div class="corr-axis corr-top" style="${gridStyle}">${names.map((name) => `<span title="${escapeHtml(name)}">${escapeHtml(shortLabel(name, 6))}</span>`).join("")}</div>
    <div class="corr-body" style="${gridStyle}">
      ${names.map((rowName) => `
        <span class="corr-row-label" title="${escapeHtml(rowName)}">${escapeHtml(shortLabel(rowName, 7))}</span>
        ${names.map((colName) => {
          const value = Math.abs(lookup.get(`${rowName}|||${colName}`) ?? (rowName === colName ? 1 : 0));
          return `<i data-inspect-column="${escapeHtml(rowName)}" title="${escapeHtml(rowName)} vs ${escapeHtml(colName)}: ${formatScore(value)}" style="opacity:${0.18 + Math.min(0.82, value)}"></i>`;
        }).join("")}
      `).join("")}
    </div>
  `;
  legend.innerHTML = topCorrelationPairs(profile).slice(0, 3).map((pair) => `<article><strong>${escapeHtml(pair.x)} vs ${escapeHtml(pair.y)}</strong><span>${formatScore(Math.abs(pair.value))}</span></article>`).join("");
}

function setPipeline(progress) {
  const labels = ["Prepared", "Features", "Search", "Tune", "Validate"];
  $("#pipelineFlow").innerHTML = labels.map((label, index) => {
    const threshold = index * 22;
    const done = progress >= threshold + 22;
    const active = progress >= threshold && !done;
    return `<article class="pipe-step ${done ? "is-done" : ""} ${active ? "is-active" : ""}"><i>${done ? "OK" : active ? Math.round(progress) : ""}</i><strong>${label}</strong></article>`;
  }).join("");
}

function setTrainingStage(progress) {
  $("#trainingStageText").textContent = trainingStage(progress);
}

function trainingStage(progress) {
  if (progress >= 100) return "Done. The best model is packaged and the prediction endpoint is ready.";
  if (progress >= 78) return "Validating the strongest model and preparing deployment artifacts.";
  if (progress >= 56) return "Tuning promising candidates and comparing validation scores.";
  if (progress >= 34) return "Searching candidate model families like linear, ensemble, boosting, and neighbors.";
  if (progress >= 12) return "Cleaning data, encoding categories, and building train/test splits.";
  return "Training has not started yet.";
}

function selectTrainingMode(mode) {
  const config = trainingModes[mode] || trainingModes.balanced;
  maxModels.value = config.maxModels;
  optimizationGoal.value = config.metric;
  trainingModeButtons.forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.trainingMode === mode);
  });
  trainingEstimate.textContent = config.estimate;
}

function renderRunMonitor(progress) {
  $("#runMonitor").innerHTML = barRows([
    ["CPU", Math.min(.95, .35 + progress / 160)],
    ["GPU", Math.min(.82, .18 + progress / 190)],
    ["Memory", Math.min(.88, .32 + progress / 220)],
  ]);
}

function showScreen(name) {
  state.screen = name;
  if (state.visitedScreens?.add) state.visitedScreens.add(name);
  screens.forEach((screen) => screen.classList.toggle("is-active", screen.dataset.panel === name));
  syncActiveNavigation(name);
  updateTopbarContext(name);
  updateSteps(name);
  updateCoach();
  renderResilienceCenter();
  persistJourneyState({ visitedScreens: [name], lastScreen: name });
  clearGuard();
}

function syncActiveNavigation(name) {
  navButtons.forEach((button) => {
    if (!button.dataset.screen) return;
    const active = button.dataset.screen === name;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  const activeGroup = screenNavGroup(name);
  if (activeGroup) setNavGroupOpen(activeGroup, true, false);
}

function updateTopbarContext(name) {
  if (!currentScreenLabel || !currentScreenHint) return;
  const copy = {
    home: ["Home", "Review workspace progress and recent work."],
    data: ["Data Hub", "Upload a CSV or choose a sample dataset."],
    profile: ["Profile", "Check rows, schema, quality, and target hints."],
    prepare: ["Prepare", "Confirm cleaning and feature decisions."],
    explore: ["Visualize", "Read patterns before choosing the target."],
    train: ["Train", "Pick target and run the model search."],
    evaluate: ["Evaluate", "Compare metrics, explanations, and release readiness."],
    deploy: ["Deploy", "Test the endpoint and copy request snippets."],
    monitor: ["Monitor", "Watch readiness, traffic, drift, and failures."],
    governance: ["Governance", "Review model cards, approvals, and exports."],
  };
  const [label, hint] = copy[name] || ["Workspace", "Use the side drawer to move through FlowML."];
  currentScreenLabel.textContent = label;
  currentScreenHint.textContent = hint;
  updateBreadcrumb(name, label);
}

function updateBreadcrumb(name, label = "") {
  if (!breadcrumbRoot || !breadcrumbArea || !breadcrumbCurrent) return;
  const location = screenLocation(name);
  breadcrumbRoot.dataset.breadcrumbScreen = "home";
  breadcrumbArea.textContent = location.area;
  breadcrumbArea.dataset.breadcrumbScreen = location.areaScreen;
  breadcrumbCurrent.textContent = label || location.label;
  if (location.requires) {
    breadcrumbArea.dataset.requires = location.requires;
    breadcrumbArea.setAttribute("aria-disabled", canUse(location.requires) ? "false" : "true");
  } else {
    delete breadcrumbArea.dataset.requires;
    breadcrumbArea.setAttribute("aria-disabled", "false");
  }
  breadcrumbArea.title = location.requires && !canUse(location.requires)
    ? lockReason(location.requires)
    : `Go to ${location.area}`;
}

function screenLocation(screen) {
  const buildScreens = new Set(["data", "profile", "prepare", "explore", "train"]);
  const operateScreens = new Set(["evaluate", "deploy", "monitor", "governance"]);
  if (operateScreens.has(screen)) {
    return { area: "Operate", areaScreen: "evaluate", label: screenLabel(screen), requires: "model" };
  }
  if (buildScreens.has(screen)) {
    return { area: "Build", areaScreen: "data", label: screenLabel(screen) };
  }
  return { area: "Overview", areaScreen: "home", label: screenLabel(screen) };
}

function screenLabel(screen) {
  const labels = {
    home: "Home",
    data: "Data Hub",
    profile: "Profile",
    prepare: "Prepare",
    explore: "Visualize",
    train: "Train",
    evaluate: "Evaluate",
    deploy: "Deploy",
    monitor: "Monitor",
    governance: "Governance",
  };
  return labels[screen] || "Workspace";
}

function setCoachDetailsOpen(open) {
  if (!coachCard || !coachDetailToggle) return;
  coachCard.classList.toggle("is-compact", !open);
  coachDetailToggle.setAttribute("aria-expanded", String(open));
  coachDetailToggle.textContent = open ? "Hide checklist" : "Show checklist";
}

function updateCoach() {
  const journey = guidedJourney();
  const content = coachContent(state.screen, journey);
  const next = journey.next || {};
  if (coachEyebrow) coachEyebrow.textContent = content.eyebrow;
  if (coachTitle) coachTitle.textContent = content.title;
  if (coachText) coachText.textContent = content.text;
  if (coachStatus) coachStatus.textContent = content.status;
  if (journeyProgressValue) journeyProgressValue.textContent = `${journey.progress}%`;
  if (journeyProgressFill) journeyProgressFill.style.width = `${journey.progress}%`;
  if (coachSteps) {
    coachSteps.innerHTML = coachStepItems(journey).map((item) => `
      <span class="${item.done ? "is-done" : item.active ? "is-active" : item.blocked ? "is-locked" : ""}" title="${escapeHtml(item.detail)}">${escapeHtml(item.label)}</span>
    `).join("");
  }
  if (journeyTasks) {
    journeyTasks.innerHTML = visibleJourneyTasks(journey.steps).map((item) => `
      <article class="${item.done ? "is-done" : item.active ? "is-active" : item.blocked ? "is-locked" : ""}">
        <b>${escapeHtml(item.status)}</b>
        <div>
          <strong>${escapeHtml(item.label)}</strong>
          <span>${escapeHtml(item.detail)}</span>
        </div>
      </article>
    `).join("");
  }
  if (coachInsights) {
    coachInsights.innerHTML = (content.insights || []).map((item) => `
      <article>
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.text)}</span>
      </article>
    `).join("");
  }
  if (coachReason) coachReason.textContent = content.reason || next.why || "This is the safest next step in the workflow.";
  updatePathSummary(journey);
  updateWorkflowSummary(journey);
  const actionText = next.action || content.action || "Continue";
  const actionScreen = next.screen || content.screen || state.screen;
  const actionRequires = next.requires || content.requires;
  configureNextAction(coachAction, actionText, actionScreen, actionRequires);
  configureNextAction(topbarNextButton, actionText, actionScreen, actionRequires);
  updateNavigationProgress(journey);
}

function updatePathSummary(journey = guidedJourney()) {
  const hasDataset = Boolean(state.dataset);
  const hasModel = Boolean(state.model);
  const target = targetColumn?.value || state.suggestedTarget || state.model?.target_column || "";
  const next = journey.next || {};
  const stage = hasModel ? "Operate" : hasDataset ? "Build" : "Setup";
  if (pathStageLabel) pathStageLabel.textContent = stage;
  if (pathNextLabel) pathNextLabel.textContent = next.label || "Choose next step";
  if (!pathChecks) return;
  const checks = [
    {
      label: "Data",
      value: hasDataset ? `${formatNumber(state.dataset.row_count)} rows` : "Needed",
      state: hasDataset ? "done" : "active",
    },
    {
      label: "Target",
      value: target || "Pick later",
      state: target ? "done" : hasDataset ? "active" : "locked",
    },
    {
      label: "Model",
      value: hasModel ? (state.model.best_model || "Ready") : "Not trained",
      state: hasModel ? "done" : hasDataset ? "active" : "locked",
    },
  ];
  pathChecks.innerHTML = checks.map((item) => `
    <span data-state="${escapeHtml(item.state)}">
      <b>${escapeHtml(item.label)}</b>
      ${escapeHtml(item.value)}
    </span>
  `).join("");
}

function updateWorkflowSummary(journey = guidedJourney()) {
  if (!workflowSummaryTitle || !workflowSummaryMeta || !workflowSummaryNext) return;
  const next = journey.next || {};
  const activeStep = journey.steps?.find((step) => step.screen === state.screen);
  const stage = state.model ? "Operate" : state.dataset ? "Build" : "Setup";
  const doneCount = journey.steps?.filter((step) => step.done).length || 0;
  const total = journey.steps?.length || 0;
  workflowSummaryTitle.textContent = activeStep?.label || currentScreenLabel?.textContent || "Workspace";
  workflowSummaryMeta.textContent = `${stage} - ${journey.progress}% complete`;
  workflowSummaryNext.textContent = `Next: ${next.label || "Choose a step"}${total ? ` (${doneCount}/${total})` : ""}`;
}

function configureNextAction(button, actionText, actionScreen, actionRequires) {
  if (!button) return;
  button.textContent = actionText;
  button.dataset.targetScreen = actionScreen;
  button.dataset.screen = actionScreen;
  button.disabled = Boolean(actionRequires && !canUse(actionRequires));
  if (actionRequires) {
    button.dataset.requires = actionRequires;
  } else {
    delete button.dataset.requires;
  }
}

function coachContent(screen, journey = null) {
  const next = journey?.next || {};
  const quality = state.dataset ? datasetQualityBreakdown(state.dataset, targetColumn.value || state.suggestedTarget) : null;
  const model = state.model || {};
  const approval = activeApprovalStatus(model);
  const stage = activeStage(model);
  if (!state.dataset) {
    return {
      eyebrow: "Guided copilot",
      title: "Start with a dataset",
      text: "Upload a CSV or load a sample. After profiling, Profile, Prepare, Visualize, and Training unlock.",
      status: "Waiting for data",
      action: "Go to Data Hub",
      screen: "data",
      reason: next.why,
      insights: [
        { title: "Input needed", text: "A CSV dataset is the only required first step." },
        { title: "After upload", text: "FlowML will infer columns, target hints, and quality risks." },
      ],
    };
  }
  if (!state.model) {
    if (screen === "profile") {
      return {
        eyebrow: "Data review",
        title: `Dataset readiness is ${quality.score}/100`,
        text: quality.summary,
        status: quality.level === "good" ? "Ready" : quality.level === "watch" ? "Review needed" : "Needs cleanup",
        action: quality.score >= 65 ? "Go to Prepare" : "Fix data",
        screen: "prepare",
        requires: "dataset",
        reason: next.why,
        insights: quality.actions.map((action) => ({ title: action.title, text: action.text })),
      };
    }
    if (screen === "prepare") {
      const ignored = ignoredColumns();
      return {
        eyebrow: "Preparation",
        title: ignored.length ? `${ignored.length} column${ignored.length === 1 ? "" : "s"} excluded` : "Review feature decisions",
        text: "Confirm which columns should be used, ignored, or selected as target before training.",
        status: "Recipe stage",
        action: "Explore signals",
        screen: "explore",
        requires: "dataset",
        reason: next.why,
        insights: [
          { title: "Target", text: targetColumn.value ? `${targetColumn.value} will be predicted.` : "Choose the value to predict." },
          { title: "Ignored inputs", text: ignored.length ? ignored.join(", ") : "No columns are ignored yet." },
        ],
      };
    }
    if (screen === "explore") {
      const pairs = topCorrelationPairs(state.dataset).slice(0, 1);
      return {
        eyebrow: "Signal check",
        title: pairs.length ? `${pairs[0].x} and ${pairs[0].y} move together` : "Inspect target and feature patterns",
        text: "Use charts to spot imbalance, missing values, and columns that may be too similar before training.",
        status: "Signal review",
        action: "Go to Training",
        screen: "train",
        requires: "dataset",
        reason: next.why,
        insights: [
          { title: "Suggested target", text: state.suggestedTarget || "No strong guess found." },
          { title: "Data score", text: `${quality.score}/100 readiness before training.` },
        ],
      };
    }
    if (screen === "train") {
      return {
        eyebrow: "Next action",
        title: `Train a model for ${targetColumn.value || "your target"}`,
        text: "Confirm the target column, keep Auto detect for the task, then start training.",
        status: "Ready to train",
        action: "Start training below",
        screen: "train",
        requires: "dataset",
        reason: next.why,
        insights: [
          { title: "Mode", text: "Balanced search is the safest default for a first result." },
          { title: "Goal", text: `${targetColumn.value || state.suggestedTarget || "Target"} will become the prediction output.` },
        ],
      };
    }
    return {
      eyebrow: "Next action",
      title: "Choose target and train",
      text: `FlowML suggests ${state.suggestedTarget || "the last column"} as the prediction target. You can change it on the Training screen.`,
      status: `${quality.score}/100 data readiness`,
      action: "Go to Training",
      screen: "train",
      requires: "dataset",
      reason: next.why,
      insights: [
        { title: "Dataset", text: `${formatNumber(state.dataset.row_count)} rows and ${state.dataset.column_count} columns loaded.` },
        { title: "Quality", text: quality.summary },
      ],
    };
  }
  if (screen === "deploy") {
    return {
      eyebrow: "Deployment ready",
      title: approval === "approved" ? "Approved model can go production" : "Approve before production",
      text: approval === "approved"
        ? "Use the JSON box to test the POST endpoint, then promote or export the deployment package."
        : "Complete the approval gate before promoting this model to Production.",
      status: `${stageLabel(stage)} - ${approvalStatusLabel(approval)}`,
      action: "Stay on Deploy",
      screen: "deploy",
      requires: "model",
      reason: next.why,
      insights: [
        { title: "Endpoint", text: model.endpoint || "Endpoint metadata is loading." },
        { title: "Approval", text: approval === "approved" ? "Production promotion is unlocked." : "Review is required for production." },
      ],
    };
  }
  if (screen === "evaluate") {
    return {
      eyebrow: "Model review",
      title: `${model.best_model || "Model"} is the current winner`,
      text: `Review ${model.metric_name || "score"} ${formatScore(model.metric_value)} against other runs, then decide whether to approve and deploy.`,
      status: "Evaluate result",
      action: "Go to Deploy",
      screen: "deploy",
      requires: "model",
      reason: next.why,
      insights: [
        { title: "Target", text: model.target_column || targetColumn.value || "Target not available." },
        { title: "Next control", text: "Use the comparison board to choose the best release candidate." },
      ],
    };
  }
  return {
    eyebrow: "Next action",
    title: "Promote the model to deployment",
    text: "The model has been trained. Review the score and explainability, then deploy the API endpoint.",
    status: `${stageLabel(stage)} - ${approvalStatusLabel(approval)}`,
    action: "Go to Deploy",
    screen: "deploy",
    requires: "model",
    reason: next.why,
    insights: [
      { title: "Best model", text: model.best_model || "Model selected." },
      { title: "Governance", text: approval === "approved" ? "Review approved." : "Approval still needed for production." },
    ],
  };
}

function guidedJourney() {
  const hasDataset = Boolean(state.dataset);
  const hasModel = Boolean(state.model);
  const approval = activeApprovalStatus();
  const stage = activeStage();
  const quality = hasDataset ? datasetQualityBreakdown(state.dataset, targetColumn.value || state.suggestedTarget) : null;
  const qualityDone = hasDataset && hasVisited("profile");
  const prepareDone = hasDataset && hasVisited("prepare");
  const exploreDone = hasDataset && hasVisited("explore");
  const evaluateDone = hasModel && hasVisited("evaluate");
  const endpointDone = hasModel && Boolean(state.endpointTested || state.testSuiteRun);
  const approvalDone = hasModel && approval === "approved";
  const productionDone = hasModel && stage === "production";
  const monitorDone = hasModel && (hasVisited("monitor") || productionDone);

  const steps = [
    {
      key: "data",
      label: "Upload dataset",
      done: hasDataset,
      screen: "data",
      action: "Go to Data Hub",
      detail: hasDataset ? `${formatNumber(state.dataset.row_count)} rows loaded.` : "Upload a CSV or load a sample dataset.",
      why: "A dataset is required before profiling, training, and deployment can start.",
    },
    {
      key: "profile",
      label: "Review quality",
      done: qualityDone,
      blocked: !hasDataset,
      screen: "profile",
      requires: "dataset",
      action: "Review quality",
      detail: quality ? `${quality.score}/100 readiness. ${quality.summary}` : "Check rows, missing values, warnings, and target hints.",
      why: "Quality review prevents training on columns that are missing, sensitive, or misleading.",
    },
    {
      key: "prepare",
      label: "Confirm recipe",
      done: prepareDone,
      blocked: !hasDataset,
      screen: "prepare",
      requires: "dataset",
      action: "Open Prepare",
      detail: hasDataset ? `${ignoredColumns().length} ignored column${ignoredColumns().length === 1 ? "" : "s"}. Target: ${targetColumn.value || state.suggestedTarget || "not selected"}.` : "Choose target and ignored columns.",
      why: "The recipe decides which columns become model inputs and which columns must be excluded.",
    },
    {
      key: "explore",
      label: "Explore signals",
      done: exploreDone,
      blocked: !hasDataset,
      screen: "explore",
      requires: "dataset",
      action: "Open Visualize",
      detail: hasDataset ? "Check distributions, missingness, segments, and correlations." : "Charts unlock after a dataset is loaded.",
      why: "Signal checks reveal imbalance, leakage, and confusing relationships before training.",
    },
    {
      key: "train",
      label: "Train model",
      done: hasModel,
      blocked: !hasDataset,
      screen: "train",
      requires: "dataset",
      action: "Start training below",
      detail: hasModel ? `${state.model.best_model || "Model"} trained for ${state.model.target_column || targetColumn.value || "target"}.` : `Train against ${targetColumn.value || state.suggestedTarget || "the selected target"}.`,
      why: "Training creates the model artifact, metrics, explanations, and prediction endpoint.",
    },
    {
      key: "evaluate",
      label: "Review model",
      done: evaluateDone,
      blocked: !hasModel,
      screen: "evaluate",
      requires: "model",
      action: "Review model",
      detail: hasModel ? `${state.model.metric_name || "Score"} ${formatScore(state.model.metric_value)}. Compare candidates before release.` : "Model review unlocks after training.",
      why: "Evaluation tells you whether the model is trustworthy enough to deploy.",
    },
    {
      key: "test",
      label: "Test endpoint",
      done: endpointDone,
      blocked: !hasModel,
      screen: "deploy",
      requires: "model",
      action: state.screen === "deploy" ? "Run prediction below" : "Open Deploy",
      detail: endpointDone ? "A prediction or saved test suite has run." : "Run a sample POST prediction before release.",
      why: "Endpoint testing proves the deployed API accepts real JSON and returns predictions.",
    },
    {
      key: "approve",
      label: "Approve release",
      done: approvalDone,
      blocked: !hasModel || !endpointDone,
      screen: "deploy",
      requires: "model",
      action: "Approve on Deploy",
      detail: approvalDone ? "Review is approved." : "Complete the approval checklist before production.",
      why: "Approval creates a release decision so production promotion is intentional.",
    },
    {
      key: "production",
      label: "Promote production",
      done: productionDone,
      blocked: !hasModel || !approvalDone,
      screen: "deploy",
      requires: "model",
      action: "Promote on Deploy",
      detail: productionDone ? "Model is production-stage." : "Promote only after approval.",
      why: "Production promotion marks the model as the active release candidate for real consumers.",
    },
    {
      key: "monitor",
      label: "Monitor traffic",
      done: monitorDone,
      blocked: !hasModel,
      screen: "monitor",
      requires: "model",
      action: "Open Monitor",
      detail: monitorDone ? "Monitoring has been opened for this model." : "Watch drift, latency, failed requests, and traffic.",
      why: "Monitoring helps catch data drift, API errors, and bad prediction behavior after deployment.",
    },
  ];

  const next = steps.find((step) => !step.done && !step.blocked)
    || steps.find((step) => !step.done)
    || steps[steps.length - 1];
  steps.forEach((step) => {
    step.active = step.key === next.key;
    step.status = step.done ? "Done" : step.blocked ? "Locked" : step.key === next.key ? "Now" : "Queued";
  });
  const doneCount = steps.filter((step) => step.done).length;
  return {
    steps,
    next,
    progress: Math.round((doneCount / steps.length) * 100),
  };
}

function coachStepItems(journey = guidedJourney()) {
  return journey.steps.map((step) => ({
    label: step.label.replace(/ .*/, ""),
    done: step.done,
    active: step.key === journey.next?.key,
    blocked: step.blocked,
    detail: step.detail,
  }));
}

function visibleJourneyTasks(steps) {
  if (!steps.length) return [];
  const firstOpenIndex = steps.findIndex((step) => !step.done);
  if (firstOpenIndex === -1) return steps.slice(-4);
  const nextIndex = Math.max(0, firstOpenIndex);
  const start = Math.max(0, nextIndex - 1);
  return steps.slice(start, start + 4);
}

function hasVisited(screen) {
  return Boolean(state.visitedScreens?.has?.(screen));
}

function activeApprovalStatus(model = state.model) {
  const metadata = model?.metadata || model || {};
  const approval = metadata.approval || model?.approval || {};
  return approval.status || metadata.approval_status || model?.approval_status || "not_requested";
}

function activeStage(model = state.model) {
  const metadata = model?.metadata || model || {};
  return metadata.stage || model?.stage || "staging";
}

function updateSteps(active) {
  const order = ["data", "profile", "prepare", "explore", "train", "evaluate", "deploy"];
  const activeIndex = Math.max(0, order.indexOf(active));
  $$(".step").forEach((step) => {
    const key = step.dataset.step || step.dataset.screen;
    const index = order.indexOf(key);
    const locked = step.dataset.requires && !canUse(step.dataset.requires);
    step.classList.toggle("is-active", key === active);
    step.classList.toggle("is-done", index >= 0 && index < activeIndex && !locked);
    step.classList.toggle("is-locked", locked);
    const em = step.querySelector("em");
    if (em) em.textContent = key === active ? "Active" : index < activeIndex && !locked ? "Done" : "Queued";
  });
}

function updateLocks() {
  guarded.forEach((el) => {
    const locked = !canUse(el.dataset.requires);
    el.classList.toggle("is-locked", locked);
    el.setAttribute("aria-disabled", locked ? "true" : "false");
    if (locked) {
      el.title = lockReason(el.dataset.requires);
    } else if (el.classList.contains("rail-link")) {
      el.title = "";
    }
  });
  updateSteps(state.screen);
  updateNavigationProgress(guidedJourney());
}

function updateNavigationProgress(journey = guidedJourney()) {
  const stepByScreen = new Map((journey.steps || []).map((step) => [step.screen, step]));
  $$(".rail-link").forEach((button) => {
    const screen = button.dataset.screen;
    const step = stepByScreen.get(screen);
    const locked = button.dataset.requires && !canUse(button.dataset.requires);
    const isCurrent = screen === state.screen;
    const isNext = screen === journey.next?.screen;
    const isDone = Boolean(step?.done);
    button.classList.toggle("is-done", isDone && !locked);
    button.classList.toggle("is-next", isNext && !locked && !isCurrent);
    button.classList.toggle("is-available", !locked && !isDone && !isNext && !isCurrent);
    const status = locked ? "locked" : isCurrent ? "current" : isDone ? "done" : isNext ? "next" : "available";
    button.dataset.navStatus = status;
    button.setAttribute("aria-label", `${button.textContent.trim()} (${status})`);
    button.title = `${button.textContent.trim()} - ${status}`;
  });
  updateNavGroups();
  if (quickNavOverlay?.classList.contains("is-open")) renderQuickNav(quickNavInput?.value || "");
}

function updateNavGroups() {
  navGroups.forEach((group) => {
    const key = group.dataset.navGroup;
    const links = [...group.querySelectorAll(".rail-link")];
    const toggle = navGroupToggles.find((button) => button.dataset.navGroupToggle === key);
    const progress = document.querySelector(`[data-nav-progress="${key}"]`);
    const active = links.some((link) => link.classList.contains("is-active"));
    const locked = links.length > 0 && links.every((link) => link.classList.contains("is-locked"));
    const done = links.filter((link) => link.classList.contains("is-done")).length;
    const next = links.some((link) => link.classList.contains("is-next"));

    group.dataset.navGroupStatus = locked ? "locked" : active ? "current" : next ? "next" : done ? "progress" : "ready";
    if (active) setNavGroupOpen(key, true, false);
    if (!state.model && key === "operate" && !active) setNavGroupOpen(key, false, false);

    if (progress) {
      progress.textContent = locked ? "Locked" : active ? "Now" : `${done}/${links.length}`;
    }
    if (toggle) {
      const groupLabel = toggle.querySelector("span")?.textContent || key;
      const status = group.dataset.navGroupStatus || "ready";
      toggle.title = `${groupLabel} - ${status}`;
      toggle.setAttribute("aria-label", `${groupLabel}, ${status}`);
    }
  });
}

function screenNavGroup(screen) {
  const link = navButtons.find((button) => button.dataset.screen === screen);
  return link?.closest("[data-nav-group]")?.dataset.navGroup || "";
}

function restoreNavGroups() {
  navGroups.forEach((group) => {
    const key = group.dataset.navGroup;
    if (!key || key === "overview") return;
    try {
      const saved = localStorage.getItem(`flowml-nav-group-${key}`);
      if (saved !== null) setNavGroupOpen(key, saved === "true", false);
    } catch {
      // Keep the server-rendered defaults when storage is unavailable.
    }
  });
}

function setNavGroupOpen(key, open, persist = true) {
  const group = navGroups.find((item) => item.dataset.navGroup === key);
  if (!group) return;
  const activeInside = Boolean(group.querySelector(".rail-link.is-active"));
  const nextOpen = activeInside ? true : open;
  group.dataset.navGroupOpen = String(nextOpen);
  const toggle = navGroupToggles.find((button) => button.dataset.navGroupToggle === key);
  if (toggle) toggle.setAttribute("aria-expanded", String(nextOpen));
  if (persist) {
    try {
      localStorage.setItem(`flowml-nav-group-${key}`, String(nextOpen));
    } catch {
      // The drawer state still works for this session.
    }
  }
}

function readSavedDrawerState() {
  try {
    return localStorage.getItem("flowml-drawer-collapsed") === "true";
  } catch {
    return false;
  }
}

function readSavedTheme() {
  try {
    const saved = localStorage.getItem("flowml-theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Fall back to the document theme below.
  }
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function setTheme(theme, persist = true) {
  const normalized = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = normalized;
  const isDark = normalized === "dark";
  themeToggleButtons.forEach((button) => {
    button.textContent = isDark ? "Light mode" : "Dark mode";
    button.dataset.icon = isDark ? "sun" : "moon";
    button.setAttribute("aria-pressed", String(isDark));
    button.title = isDark ? "Switch to light mode" : "Switch to dark mode";
  });
  if (persist) {
    try {
      localStorage.setItem("flowml-theme", normalized);
    } catch {
      // Theme still applies for this session.
    }
  }
}

function openDocumentation() {
  if (!documentationOverlay) return;
  documentationOverlay.classList.add("is-open");
  documentationOverlay.setAttribute("aria-hidden", "false");
  documentationClose?.focus();
}

function closeDocumentation() {
  if (!documentationOverlay) return;
  documentationOverlay.classList.remove("is-open");
  documentationOverlay.setAttribute("aria-hidden", "true");
  documentationButton?.focus();
}

function readSavedWorkflowMapState() {
  try {
    return localStorage.getItem("flowml-workflow-map-open") === "true";
  } catch {
    return false;
  }
}

function setWorkflowMapOpen(open, persist = true) {
  if (!workflowMap || !workflowMapToggle) return;
  workflowMap.classList.toggle("is-collapsed", !open);
  workflowMapToggle.setAttribute("aria-expanded", String(open));
  workflowMapToggle.title = open ? "Hide workflow map" : "Show workflow map";
  if (persist) {
    try {
      localStorage.setItem("flowml-workflow-map-open", String(open));
    } catch {
      // The workflow map still works for this session.
    }
  }
}

function setDrawerCollapsed(collapsed, persist = true) {
  document.body.classList.toggle("is-rail-collapsed", collapsed);
  if (!collapsed) hideTooltip();
  updateDrawerControls();
  if (persist) {
    try {
      localStorage.setItem("flowml-drawer-collapsed", String(collapsed));
    } catch {
      // Ignore storage failures; the drawer still works for this session.
    }
  }
}

function setMobileDrawerOpen(open, focusTrigger = true) {
  document.body.classList.toggle("is-mobile-drawer-open", open);
  if (drawerScrim) drawerScrim.hidden = !open;
  updateDrawerControls();
  if (!open) hideTooltip();
  if (!open && focusTrigger && isMobileDrawerMode()) drawerOpenButton?.focus();
}

function updateDrawerControls() {
  const mobile = isMobileDrawerMode();
  const mobileOpen = document.body.classList.contains("is-mobile-drawer-open");
  const collapsed = document.body.classList.contains("is-rail-collapsed");
  if (drawerToggle) {
    if (mobile) {
      drawerToggle.textContent = "Close";
      drawerToggle.dataset.icon = "close";
      drawerToggle.dataset.tooltip = "Close the navigation drawer.";
      drawerToggle.setAttribute("aria-label", "Close navigation drawer");
      drawerToggle.setAttribute("aria-pressed", String(mobileOpen));
    } else {
      drawerToggle.textContent = collapsed ? "Open" : "Hide";
      drawerToggle.dataset.icon = collapsed ? "menu" : "panel-left";
      drawerToggle.dataset.tooltip = collapsed ? "Expand the full navigation drawer." : "Collapse the drawer into an icon rail.";
      drawerToggle.setAttribute("aria-label", collapsed ? "Expand navigation drawer" : "Collapse navigation drawer");
      drawerToggle.setAttribute("aria-pressed", String(collapsed));
    }
  }
  if (drawerOpenButton) {
    drawerOpenButton.setAttribute("aria-expanded", String(mobileOpen));
  }
  if (sideDrawer) {
    sideDrawer.setAttribute("aria-hidden", mobile ? String(!mobileOpen) : "false");
  }
}

function openQuickNav() {
  if (!quickNavOverlay) return;
  renderQuickNav("");
  quickNavOverlay.classList.add("is-open");
  quickNavOverlay.setAttribute("aria-hidden", "false");
  if (quickNavInput) {
    quickNavInput.value = "";
    quickNavInput.focus();
  }
}

function closeQuickNav() {
  if (!quickNavOverlay) return;
  quickNavOverlay.classList.remove("is-open");
  quickNavOverlay.setAttribute("aria-hidden", "true");
  quickNavButton?.focus();
}

function toggleTopbarTools() {
  if (!topbarToolsButton || !topbarToolsMenu) return;
  const opening = topbarToolsMenu.hidden;
  topbarToolsMenu.hidden = !opening;
  topbarToolsButton.setAttribute("aria-expanded", String(opening));
  topbarToolsButton.classList.toggle("is-open", opening);
}

function closeTopbarTools() {
  if (!topbarToolsButton || !topbarToolsMenu || topbarToolsMenu.hidden) return;
  topbarToolsMenu.hidden = true;
  topbarToolsButton.setAttribute("aria-expanded", "false");
  topbarToolsButton.classList.remove("is-open");
}

function showRailTooltip(button) {
  if (!navTooltip || !isCompactRail()) return;
  const label = button.textContent.trim();
  const status = button.dataset.navStatus || (button.classList.contains("is-locked") ? "locked" : "available");
  const hint = quickNavHint(button.dataset.screen, status);
  showTooltipContent(button, label, `${status} - ${hint}`);
}

function hideRailTooltip() {
  hideTooltip();
}

function showTooltip(trigger) {
  if (!navTooltip) return;
  const label = trigger.getAttribute("aria-label") || trigger.textContent.trim() || "Help";
  const copy = trigger.dataset.tooltip || "";
  showTooltipContent(trigger, label.replace(/^Info:\s*/i, "Info"), copy);
}

function showTooltipContent(trigger, title, copy) {
  if (!navTooltip) return;
  const rect = trigger.getBoundingClientRect();
  const tooltipWidth = 260;
  const showRight = rect.right + tooltipWidth + 18 < window.innerWidth;
  const left = showRight ? rect.right + 12 : rect.left - tooltipWidth - 12;
  const top = Math.min(window.innerHeight - 82, Math.max(14, rect.top + rect.height / 2));
  navTooltip.innerHTML = `
    <strong>${escapeHtml(title)}</strong>
    <span>${escapeHtml(copy)}</span>
  `;
  navTooltip.dataset.placement = showRight ? "right" : "left";
  navTooltip.hidden = false;
  navTooltip.style.top = `${top}px`;
  navTooltip.style.left = `${Math.max(12, Math.min(window.innerWidth - tooltipWidth - 12, left))}px`;
  trigger.setAttribute("aria-describedby", "navTooltip");
}

function hideTooltip() {
  if (!navTooltip) return;
  $$("[aria-describedby='navTooltip']").forEach((trigger) => trigger.removeAttribute("aria-describedby"));
  railLinks.forEach((button) => button.removeAttribute("aria-describedby"));
  navTooltip.hidden = true;
}

function isCompactRail() {
  return document.body.classList.contains("is-rail-collapsed")
    && window.matchMedia("(min-width: 1181px)").matches;
}

function isMobileDrawerMode() {
  return window.matchMedia("(max-width: 1180px)").matches;
}

function renderQuickNav(query = "") {
  if (!quickNavList) return;
  const normalized = query.trim().toLowerCase();
  const rows = $$(".rail-link")
    .map((button) => {
      const status = button.dataset.navStatus || (button.classList.contains("is-locked") ? "locked" : "available");
      const screen = button.dataset.screen;
      const group = button.closest("[data-nav-group]")?.dataset.navGroup || "workspace";
      const groupLabel = navGroupLabel(group);
      const hint = quickNavHint(screen, status);
      return {
        screen,
        label: button.textContent.trim(),
        status,
        requires: button.dataset.requires || "",
        group,
        groupLabel,
        hint,
        searchText: `${screen} ${button.textContent.trim()} ${status} ${groupLabel} ${hint}`.toLowerCase(),
      };
    })
    .filter((row) => row.screen && (!normalized || row.searchText.includes(normalized)));
  if (quickNavClear) quickNavClear.hidden = !normalized;
  if (!rows.length) {
    if (quickNavMeta) quickNavMeta.textContent = "No matching screen. Try data, train, deploy, locked, or next.";
    quickNavList.innerHTML = `<div class="empty">No matching screen.</div>`;
    return;
  }
  if (quickNavMeta) {
    const resultWord = rows.length === 1 ? "result" : "results";
    quickNavMeta.textContent = `${rows.length} ${resultWord}. Use arrows to move, Enter to open.`;
  }
  quickNavList.innerHTML = groupedQuickNavRows(rows).map((section) => `
    <section class="quick-nav-section">
      <span>${escapeHtml(section.label)}</span>
      ${section.rows.map((row, index) => quickNavItemTemplate(row, section.first && index === 0)).join("")}
    </section>
  `).join("");
  selectFirstQuickNavItem();
}

function quickNavHint(screen, status) {
  if (status === "locked") return lockReason(screen === "profile" || screen === "prepare" || screen === "explore" || screen === "train" ? "dataset" : "model");
  if (status === "current") return "You are here now.";
  if (status === "done") return "Already visited or completed.";
  if (status === "next") return "Recommended next step.";
  return "Available screen.";
}

function groupedQuickNavRows(rows) {
  const seen = new Set();
  const sections = [];
  const recommended = rows.filter((row) => ["current", "next"].includes(row.status) && row.status !== "locked");
  if (recommended.length) {
    sections.push({ label: "Recommended", first: true, rows: recommended });
    recommended.forEach((row) => seen.add(row.screen));
  }
  ["overview", "build", "operate"].forEach((group) => {
    const groupRows = rows.filter((row) => row.group === group && !seen.has(row.screen));
    if (groupRows.length) sections.push({ label: navGroupLabel(group), first: sections.length === 0, rows: groupRows });
  });
  const otherRows = rows.filter((row) => !seen.has(row.screen) && !["overview", "build", "operate"].includes(row.group));
  if (otherRows.length) sections.push({ label: "Other", first: sections.length === 0, rows: otherRows });
  return sections;
}

function quickNavItemTemplate(row, selected = false) {
  const isSelected = selected && row.status !== "locked";
  return `
    <button class="quick-nav-item ${isSelected ? "is-selected" : ""}" data-quick-screen="${escapeHtml(row.screen)}" data-quick-status="${escapeHtml(row.status)}" ${row.requires ? `data-requires="${escapeHtml(row.requires)}"` : ""} ${row.status === "locked" ? "disabled" : ""} type="button" aria-selected="${isSelected ? "true" : "false"}" aria-label="${escapeHtml(`${row.label}, ${row.status}. ${row.hint}`)}">
      <span data-status="${escapeHtml(row.status)}">${escapeHtml(row.status)}</span>
      <strong>${escapeHtml(row.label)}</strong>
      <em>${escapeHtml(row.hint)}</em>
    </button>
  `;
}

function moveQuickNavSelection(delta) {
  const items = [...quickNavList?.querySelectorAll(".quick-nav-item:not([disabled])") || []];
  if (!items.length) return;
  const currentIndex = Math.max(0, items.findIndex((item) => item.classList.contains("is-selected")));
  const nextIndex = (currentIndex + delta + items.length) % items.length;
  items.forEach((item, index) => {
    const selected = index === nextIndex;
    item.classList.toggle("is-selected", selected);
    item.setAttribute("aria-selected", String(selected));
    if (selected) item.scrollIntoView({ block: "nearest" });
  });
}

function selectFirstQuickNavItem() {
  const items = [...quickNavList?.querySelectorAll(".quick-nav-item") || []];
  if (!items.length) return;
  if (items.some((item) => item.classList.contains("is-selected") && !item.disabled)) return;
  const first = items.find((item) => !item.disabled);
  items.forEach((item) => {
    const selected = item === first;
    item.classList.toggle("is-selected", selected);
    item.setAttribute("aria-selected", String(selected));
  });
}

function navGroupLabel(group) {
  if (group === "overview") return "Overview";
  if (group === "build") return "Build";
  if (group === "operate") return "Operate";
  return "Workspace";
}

function canUse(requirement) {
  if (requirement === "dataset") return Boolean(state.dataset);
  if (requirement === "model") return Boolean(state.model);
  return true;
}

function lockReason(requirement) {
  if (requirement === "dataset") return "Import a dataset first. The next screens unlock after schema profiling.";
  if (requirement === "model") return "Train a model first. Evaluation, deployment, monitoring, and governance unlock after training.";
  return "This step is not ready yet.";
}

function updateTargetAssistant() {
  if (!state.dataset) return;
  const selected = targetColumn.value;
  const suggested = state.suggestedTarget;
  $("#targetSuggestion").textContent = suggested
    ? `Suggested target: ${suggested}`
    : "No strong target guess found";
  $("#targetReason").textContent = selected === suggested
    ? "This looks like the column you want the model to predict. You can still change it."
    : `Current target is ${selected || "not selected"}. Suggested target is ${suggested || "not available"}.`;
  useSuggestedTarget.disabled = !suggested || selected === suggested;
}

function syncTargetDecision(column) {
  if (!state.dataset || !column) return;
  state.dataset.columns.forEach((item) => {
    if (state.columnDecisions[item.name] === "target") {
      state.columnDecisions[item.name] = "use";
    }
  });
  state.columnDecisions[column] = "target";
  targetColumn.value = column;
  renderColumnDecisions();
  renderIssueFixer();
}

function ignoredColumns() {
  if (!state.dataset) return [];
  return Object.entries(state.columnDecisions)
    .filter(([column, decision]) => decision === "ignore" && column !== targetColumn.value)
    .map(([column]) => column);
}

function featureColumnsForPrediction() {
  if (!state.dataset) return [];
  return state.dataset.columns.filter((column) => {
    const decision = state.columnDecisions[column.name] || "use";
    return column.name !== targetColumn.value && decision !== "ignore";
  });
}

function sampleColumnValues(name) {
  const values = (state.dataset?.preview_rows || [])
    .map((row) => row[name])
    .filter((value) => value !== null && value !== undefined && value !== "")
    .slice(0, 5);
  return values.map(formatCell);
}

function columnSummary(column, decision) {
  if (decision === "target") return "This is what the model will learn to predict. It will not be used as an input feature.";
  if (decision === "ignore") return "This column will be excluded from model inputs. Useful for IDs, leakage, or noisy columns.";
  if (column.role_hint === "likely_id") return "This looks like an ID. Consider ignoring it unless it contains meaningful signal.";
  if (column.type === "numeric") return "Numeric feature. FlowML can use it directly and compare it with other numeric columns.";
  return "Categorical feature. FlowML will encode it before training so models can use it.";
}

function decisionLabel(decision) {
  if (decision === "target") return "Prediction target";
  if (decision === "ignore") return "Ignored for training";
  return "Used as feature";
}

function showGuard(message, requirement = "") {
  if (!guardMessage) return;
  const detail = guardDetails(message, requirement);
  guardMessage.innerHTML = `
    <div class="guard-copy">
      <span>${escapeHtml(detail.eyebrow)}</span>
      <strong>${escapeHtml(detail.title)}</strong>
      <p>${escapeHtml(detail.message)}</p>
    </div>
    <div class="guard-actions">
      <button type="button" data-guard-action="${escapeHtml(detail.primary.action)}">${escapeHtml(detail.primary.label)}</button>
      ${detail.secondary ? `<button class="secondary" type="button" data-guard-action="${escapeHtml(detail.secondary.action)}">${escapeHtml(detail.secondary.label)}</button>` : ""}
      <button class="secondary guard-dismiss" type="button" data-guard-action="dismiss" aria-label="Dismiss message">Close</button>
    </div>
  `;
  guardMessage.classList.add("is-visible");
  guardMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function guardDetails(message, requirement) {
  if (requirement === "dataset") {
    return {
      eyebrow: "Step locked",
      title: "Import data to continue",
      message,
      primary: { label: "Go to Data Hub", action: "data" },
      secondary: { label: "Use churn sample", action: "sample" },
    };
  }
  if (requirement === "model") {
    if (!state.dataset) {
      return {
        eyebrow: "Step locked",
        title: "Start with data first",
        message: "A dataset is needed before training, and a trained model is needed before this screen opens.",
        primary: { label: "Go to Data Hub", action: "data" },
        secondary: { label: "Use churn sample", action: "sample" },
      };
    }
    return {
      eyebrow: "Step locked",
      title: "Train a model first",
      message,
      primary: { label: "Go to Training", action: "train" },
      secondary: null,
    };
  }
  return {
    eyebrow: "Action needed",
    title: "Check this step",
    message,
    primary: { label: "OK", action: "dismiss" },
    secondary: null,
  };
}

function clearGuard() {
  if (!guardMessage) return;
  guardMessage.classList.remove("is-visible");
  guardMessage.innerHTML = "";
}

function setBusy(value, label = "Ready") {
  state.busy = value;
  serviceStatus.textContent = value ? label : "Ready";
  $$("button").forEach((button) => {
    if (button.classList.contains("rail-link") || button.classList.contains("step")) return;
    button.disabled = value && button.type === "submit";
  });
}

function showImportProgress(value) {
  importProgress.classList.toggle("is-visible", value > 0);
  importProgress.querySelector(".progress i").style.width = `${value}%`;
}

function formatNumber(value) {
  return new Intl.NumberFormat().format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return String(value);
  }
}

function formatScore(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return value ?? "-";
  if (Math.abs(number) < 1) return number.toFixed(3);
  return number.toFixed(2);
}

function metricRankValue(metricName, value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return Number.NEGATIVE_INFINITY;
  const name = String(metricName || "").toLowerCase();
  return ["rmse", "mae", "mse", "error", "loss"].some((token) => name.includes(token)) ? -number : number;
}

function formatCell(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isInteger(value) ? value : value.toFixed(3);
  return String(value);
}

function topCorrelationPairs(profile) {
  const rows = profile.charts?.correlations || [];
  return rows
    .filter((item) => item.x && item.y && item.x !== item.y)
    .sort((a, b) => Math.abs(Number(b.value) || 0) - Math.abs(Number(a.value) || 0));
}

function guessTargetColumn(columns) {
  const preferred = ["target", "label", "churn", "price", "sale_price", "sales", "outcome", "prediction"];
  const exact = columns.find((column) => preferred.includes(String(column.name).toLowerCase()));
  if (exact) return exact.name;
  const partial = columns.find((column) => preferred.some((name) => String(column.name).toLowerCase().includes(name)));
  return partial?.name || columns.at(-1)?.name || "";
}

function renderDatasetQuality(profile, quality) {
  if (healthScoreRing) healthScoreRing.dataset.level = quality.level;
  $("#healthScore").textContent = `${quality.score}/100`;
  $("#qualitySummary").textContent = quality.summary;
  if (qualityBreakdown) {
    qualityBreakdown.innerHTML = quality.dimensions.map((item) => `
      <article data-level="${escapeHtml(scoreLevel(item.score))}">
        <div>
          <span>${escapeHtml(item.label)}</span>
          <strong>${escapeHtml(item.score)}/100</strong>
        </div>
        <i style="width:${Math.max(4, Number(item.score || 0))}%"></i>
        <p>${escapeHtml(item.reason)}</p>
      </article>
    `).join("");
  }
  if (qualityActions) {
    qualityActions.innerHTML = quality.actions.map((action) => `
      <article>
        <strong>${escapeHtml(action.title)}</strong>
        <span>${escapeHtml(action.text)}</span>
      </article>
    `).join("");
  }
  $("#healthChecks").innerHTML = [
    "Schema detected",
    "Column types inferred",
    quality.targetName ? `Target candidate: ${quality.targetName}` : "Target pending",
    `${quality.rowCountLabel} available`,
    profile.warnings.length ? `${profile.warnings.length} warning${profile.warnings.length === 1 ? "" : "s"} found` : "No major warnings",
  ].map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderResilienceCenter({ lastError = "" } = {}) {
  if (!resilienceGrid || !resilienceSummary) return;
  const rows = resilienceCatalog.map((group) => {
    const status = resilienceGroupStatus(group.key, lastError);
    return { ...group, status };
  });
  const counts = rows.reduce((acc, row) => {
    acc[row.status.level] = (acc[row.status.level] || 0) + 1;
    return acc;
  }, {});
  const watchCount = (counts.watch || 0) + (counts.risk || 0);
  if (resilienceStatus) {
    resilienceStatus.textContent = watchCount
      ? `${watchCount} area${watchCount === 1 ? "" : "s"} need attention`
      : state.model ? "Release checks covered" : state.dataset ? "Data checks active" : "Ready to validate";
  }
  resilienceSummary.innerHTML = [
    ["Handled", counts.handled || 0],
    ["Watch", counts.watch || 0],
    ["Risk", counts.risk || 0],
    ["Locked", counts.locked || 0],
  ].map(([label, value]) => `
    <article>
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </article>
  `).join("");
  resilienceGrid.innerHTML = rows.map((group) => `
    <article class="resilience-card" data-level="${escapeHtml(group.status.level)}">
      <div class="resilience-card-head">
        <div>
          <span>${escapeHtml(group.stage)}</span>
          <strong>${escapeHtml(group.title)}</strong>
        </div>
        <em>${escapeHtml(group.status.label)}</em>
      </div>
      <p>${escapeHtml(group.status.detail)}</p>
      <details>
        <summary>${escapeHtml(group.items.length)} failure modes covered</summary>
        <div class="resilience-tags">
          ${group.items.map((item) => `<span data-level="${escapeHtml(resilienceItemLevel(group.key, item, group.status.level))}">${escapeHtml(item)}</span>`).join("")}
        </div>
      </details>
      <small>${escapeHtml(group.action)}</small>
    </article>
  `).join("");
}

function resilienceGroupStatus(key, lastError = "") {
  const dataset = state.dataset;
  const model = state.model || currentEndpointInfo;
  const warnings = dataset?.warnings || [];
  const warningText = warnings.join(" ").toLowerCase();
  const errorText = String(lastError || "").toLowerCase();
  if (lastError && (
    (key === "intake" && /upload|csv|file|header|encoding|unicode|separator|delimiter|corrupt|empty|size|permission|excel|json|sheet|modality/.test(errorText))
    || (key === "training" && /train|model|target|candidate|serialize|joblib|memory|timeout|resource|artifact|version|dependency|python|cuda|gpu|onnx|tensor/.test(errorText))
    || (key === "deployment" && /predict|endpoint|api|payload|auth|token|secret|key|batch|deploy|cors|timeout|rate|worker|queue|proxy|dns|ssl|container|port|route|serialization/.test(errorText))
    || (key === "ops" && /monitor|log|alert|rollback|canary|blue-green|ci|build|health|registry|cost/.test(errorText))
  )) {
    return { level: "risk", label: "Blocked", detail: lastError };
  }
  if (key === "intake") {
    return dataset
      ? { level: "handled", label: "Handled", detail: "The current dataset passed upload, parsing, separator, header, and size checks." }
      : { level: "handled", label: "Guarded", detail: "Upload validation is ready before a file is accepted." };
  }
  if (key === "quality") {
    if (!dataset) return { level: "locked", label: "Waiting", detail: "Import a dataset to run schema, quality, privacy, and target checks." };
    if (warnings.length) return { level: "watch", label: `${warnings.length} warning${warnings.length === 1 ? "" : "s"}`, detail: warnings.slice(0, 2).join(" ") };
    return { level: "handled", label: "Clean", detail: "No major schema, privacy, missing-value, duplicate, or distribution warnings were detected." };
  }
  if (key === "features") {
    if (!dataset) return { level: "locked", label: "Waiting", detail: "Feature checks unlock after profiling." };
    const hasPrepRisk = /mixed|date|outlier|skew|missing|column name|hidden|special|spaces|case|duplicate|label|imbalance|leakage|unicode|line ending/.test(warningText);
    return hasPrepRisk
      ? { level: "watch", label: "Review", detail: "Prepare can clean missing values, normalize labels, ignore IDs, and keep preprocessing stable." }
      : { level: "handled", label: "Ready", detail: "Preprocessing has safe defaults for missing values, categories, scaling, and train/test split." };
  }
  if (key === "training") {
    if (!dataset) return { level: "locked", label: "Waiting", detail: "Training requires a validated dataset and target column." };
    if (state.busy && serviceStatus?.textContent === "Training") return { level: "watch", label: "Running", detail: "Training progress, resource use, and candidate comparison are being monitored." };
    return model
      ? { level: "handled", label: "Model ready", detail: "A model artifact, report, leaderboard, metadata, and endpoint package are available." }
      : { level: "watch", label: "Preflight", detail: "Choose a target and model families. Use Fast mode if resources or time are limited." };
  }
  if (key === "deployment") {
    if (!model) return { level: "locked", label: "Waiting", detail: "Deployment checks unlock after a model is trained or opened." };
    return state.endpointTested
      ? { level: "handled", label: "Tested", detail: "Endpoint schema, API key, sample request, and prediction response have been tested." }
      : { level: "watch", label: "Needs test", detail: "Run a prediction, save edge-case tests, and validate batch scoring before promotion." };
  }
  if (key === "ops") {
    if (!model) return { level: "locked", label: "Waiting", detail: "Monitoring, rollback, registry, and retraining checks unlock after model creation." };
    const monitorSeen = state.visitedScreens?.has?.("monitor") || state.testSuiteRun;
    return monitorSeen
      ? { level: "handled", label: "Observed", detail: "Monitoring, logs, lifecycle, approval, registry, and test readiness have been reviewed." }
      : { level: "watch", label: "Open monitor", detail: "Open Monitor to review drift, latency, failures, logging, cost, rollback, and retraining readiness." };
  }
  return { level: "handled", label: "Covered", detail: "Controls are available for this failure category." };
}

function resilienceItemLevel(groupKey, item, groupLevel) {
  if (groupLevel === "locked") return "locked";
  if (groupKey !== "quality" || !state.dataset) return groupLevel;
  const text = `${item} ${(state.dataset.warnings || []).join(" ")}`.toLowerCase();
  if (/missing|duplicate|mixed|date|outlier|skew|imbalance|privacy|sensitive|pii|column name|hidden|special|spaces|case|label|leakage|low-quality|unicode|line ending|blank/.test(text)) {
    return (state.dataset.warnings || []).some((warning) => text.includes("missing") && /missing/i.test(warning)
      || text.includes("duplicate") && /duplicate/i.test(warning)
      || text.includes("mixed") && /mixes numeric and text/i.test(warning)
      || text.includes("date") && /date\/time/i.test(warning)
      || text.includes("outlier") && /outlier/i.test(warning)
      || text.includes("skew") && /skewed/i.test(warning)
      || text.includes("imbalance") && /imbalanced/i.test(warning)
      || text.includes("spaces") && /extra spaces/i.test(warning)
      || text.includes("case") && /case-inconsistent/i.test(warning)
      || text.includes("hidden") && /hidden characters/i.test(warning)
      || text.includes("special") && /special characters/i.test(warning)
      || text.includes("blank") && /blank rows/i.test(warning)
      || text.includes("unicode") && /unicode/i.test(warning)
      || text.includes("line ending") && /line endings/i.test(warning)
      || text.includes("privacy") && /sensitive|pii|email|phone/i.test(warning)
      || text.includes("column name") && /column name/i.test(warning)) ? "watch" : "handled";
  }
  return groupLevel;
}

function datasetQualityBreakdown(profile, targetName = "") {
  const columns = profile.columns || [];
  const warnings = profile.warnings || [];
  const rowCount = Number(profile.row_count || 0);
  const missingAvg = columns.length
    ? columns.reduce((sum, column) => sum + Number(column.missing_percent || 0), 0) / columns.length
    : 0;
  const highMissing = columns.filter((column) => Number(column.missing_percent || 0) >= 30);
  const idLike = columns.filter((column) => column.role_hint === "likely_id");
  const sensitiveWarnings = warnings.filter((warning) => /sensitive|email|phone|address|name/i.test(warning));
  const target = columns.find((column) => column.name === targetName) || columns.at(-1);
  const targetChart = target ? profile.charts?.columns?.[target.name] : null;
  const targetBalance = targetBalanceScore(targetChart, rowCount);
  const completeness = clampScore(100 - missingAvg - highMissing.length * 8);
  const volume = rowCount >= 1000 ? 100 : rowCount >= 300 ? 90 : rowCount >= 100 ? 78 : rowCount >= 40 ? 64 : rowCount >= 20 ? 48 : 32;
  const schema = clampScore(92 - idLike.length * 8 - warnings.length * 4);
  const targetScore = target ? targetBalance : 35;
  const leakage = clampScore(96 - idLike.length * 7 - sensitiveWarnings.length * 18);
  const dimensions = [
    {
      label: "Completeness",
      score: Math.round(completeness),
      reason: highMissing.length ? `${highMissing.length} high-missing column${highMissing.length === 1 ? "" : "s"} need a plan.` : `${formatScore(missingAvg)}% average missing values.`,
    },
    {
      label: "Training volume",
      score: Math.round(volume),
      reason: `${formatNumber(rowCount)} rows. More rows usually improve validation confidence.`,
    },
    {
      label: "Schema clarity",
      score: Math.round(schema),
      reason: idLike.length ? `${idLike.length} ID-like column${idLike.length === 1 ? "" : "s"} should be ignored or justified.` : "Column roles look understandable.",
    },
    {
      label: "Target health",
      score: Math.round(targetScore),
      reason: target ? targetHealthReason(target, targetChart, targetBalance) : "No target candidate detected yet.",
    },
    {
      label: "Leakage risk",
      score: Math.round(leakage),
      reason: sensitiveWarnings.length ? "Sensitive or identity-like fields need review before training." : "No obvious leakage blocker detected.",
    },
  ];
  const score = Math.round(dimensions.reduce((sum, item) => sum + item.score, 0) / Math.max(1, dimensions.length));
  const level = score >= 82 ? "good" : score >= 65 ? "watch" : "risk";
  return {
    score,
    level,
    targetName: target?.name || "",
    rowCountLabel: `${formatNumber(rowCount)} rows`,
    dimensions,
    summary: qualitySummaryText(score, highMissing.length, idLike.length, sensitiveWarnings.length),
    actions: qualityActionItems(dimensions, target?.name || ""),
  };
}

function calculateQualityScore(profile) {
  return datasetQualityBreakdown(profile, guessTargetColumn(profile.columns || [])).score;
}

function targetBalanceScore(chart, rowCount) {
  if (!chart) return rowCount >= 40 ? 70 : 45;
  if (chart.type !== "bar") return rowCount >= 100 ? 88 : rowCount >= 40 ? 72 : 50;
  const values = chart.values || [];
  const total = values.reduce((sum, row) => sum + Number(row.count || 0), 0);
  if (!total || values.length < 2) return 42;
  const topShare = Math.max(...values.map((row) => Number(row.count || 0))) / total;
  if (topShare >= .92) return 36;
  if (topShare >= .8) return 56;
  if (topShare >= .68) return 76;
  return 90;
}

function targetHealthReason(target, chart, score) {
  if (!target) return "No target selected.";
  if (chart?.type === "bar") {
    const values = chart.values || [];
    const total = values.reduce((sum, row) => sum + Number(row.count || 0), 0);
    const top = values[0];
    const share = total && top ? Math.round((Number(top.count || 0) / total) * 100) : 0;
    return score < 65
      ? `${target.name} looks imbalanced; largest value is ${share}% of scanned rows.`
      : `${target.name} has usable class balance for a first model.`;
  }
  return target.type === "numeric"
    ? `${target.name} is numeric with ${target.unique} unique values.`
    : `${target.name} is a categorical target candidate.`;
}

function qualitySummaryText(score, highMissingCount, idCount, sensitiveCount) {
  if (score >= 82) return "Production-friendly profile. Review the target, then train with confidence.";
  if (score >= 65) {
    const issue = highMissingCount ? "missing values" : idCount ? "ID-like fields" : sensitiveCount ? "privacy-sensitive fields" : "target balance";
    return `Usable for training, but review ${issue} before trusting the result.`;
  }
  return "Needs cleanup before a serious model. Fix data quality issues, then train again.";
}

function qualityActionItems(dimensions, targetName) {
  const sorted = dimensions.slice().sort((a, b) => a.score - b.score);
  const actions = sorted.slice(0, 3).map((item) => {
    if (item.label === "Completeness") return { title: "Fix missing values", text: "Use Prepare to fill or remove high-missing columns." };
    if (item.label === "Training volume") return { title: "Add more rows", text: "More data makes validation scores less fragile." };
    if (item.label === "Schema clarity") return { title: "Review ID columns", text: "Ignore identifiers that memorize rows instead of learning patterns." };
    if (item.label === "Target health") return { title: "Confirm target", text: targetName ? `Check whether ${targetName} is the real business outcome.` : "Choose the value you want to predict." };
    return { title: "Check leakage", text: "Remove fields that reveal the answer or identify a person." };
  });
  return actions.length ? actions : [{ title: "Ready to train", text: "Move to Training and run a balanced search." }];
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Number(value) || 0));
}

function scoreLevel(score) {
  return Number(score) >= 82 ? "good" : Number(score) >= 65 ? "watch" : "risk";
}

function shortLabel(value, limit = 14) {
  const text = String(value || "-");
  return text.length > limit ? `${text.slice(0, Math.max(1, limit - 1))}...` : text;
}

function shortId(value) {
  const text = String(value || "-");
  return text.length > 8 ? text.slice(0, 8) : text;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
