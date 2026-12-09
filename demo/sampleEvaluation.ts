import type { EvaluationResult } from '../types';
import { calculateChileanGrade } from '../utils/gradingScales';
import type { Lang } from '../i18n/language';

/** Nombre que se muestra en el informe del modo demo. */
export const DEMO_REPO_NAME = 'proyecto-ejemplo-kedro (demo)';
export const DEMO_REPO_NAME_EN = 'sample-kedro-project (demo)';

/**
 * Evaluación de ejemplo para el modo demo. Es un caso ficticio escrito a mano:
 * no corresponde a ninguna entrega real ni fue generado por Gemini en vivo.
 * Sirve para mostrar el informe sin necesidad de una clave de API.
 */
const report: EvaluationResult['report'] = [
    { criterion: "1. Estructura y Configuración del Proyecto Kedro (10%)", score: 90, feedback: "**Fortalezas:** el proyecto respeta la plantilla de Kedro, con `conf/base` y `conf/local` bien separados y `pyproject.toml` completo.\n\n**A mejorar:** `parameters.yml` mezcla parámetros de limpieza y de modelado; sepáralos por pipeline." },
    { criterion: "2. Implementación del Catálogo de Datos (10%)", score: 80, feedback: "**Fortalezas:** los tres datasets crudos y los intermedios están declarados en `catalog.yml` con tipos correctos.\n\n**A mejorar:** faltan los datasets de `05_model_input`; hoy se guardan desde un notebook y no quedan versionados." },
    { criterion: "3. Desarrollo de Nodos y Funciones (10%)", score: 70, feedback: "**Fortalezas:** funciones puras, con nombres claros y *type hints*.\n\n**A mejorar:** `limpiar_ventas` hace cuatro cosas distintas en 80 líneas. Divídela y agrega *docstrings*." },
    { criterion: "4. Construcción de Pipelines (10%)", score: 80, feedback: "**Fortalezas:** dos pipelines registrados (`data_engineering` y `feature_engineering`) con entradas y salidas bien encadenadas.\n\n**A mejorar:** no hay *tags* ni *namespaces*, así que no se puede ejecutar una etapa por separado." },
    { criterion: "5. Análisis Exploratorio de Datos - EDA (10%)", score: 90, feedback: "**Fortalezas:** EDA completo: distribuciones, correlaciones y análisis de nulos, cada gráfico con su interpretación.\n\n**A mejorar:** falta revisar valores atípicos en `monto`." },
    { criterion: "6. Limpieza y Tratamiento de Datos (10%)", score: 70, feedback: "**Fortalezas:** la imputación está justificada por columna.\n\n**A mejorar:** los duplicados se eliminan sin reportar cuántos eran, y las fechas se convierten sin validar el formato." },
    { criterion: "7. Transformación y Feature Engineering (10%)", score: 60, feedback: "**Fortalezas:** las variables de fecha derivadas (mes, día de la semana) tienen sentido para el problema.\n\n**A mejorar:** el escalado se ajusta con todo el conjunto antes de separar entrenamiento y prueba: hay fuga de información." },
    { criterion: "8. Identificación de Targets para ML (10%)", score: 80, feedback: "**Fortalezas:** el *target* de clasificación y el de regresión están definidos y justificados desde el negocio.\n\n**A mejorar:** no se analiza el desbalance de clases." },
    { criterion: "9. Documentación y Notebooks (10%)", score: 70, feedback: "**Fortalezas:** el README explica cómo instalar y ejecutar.\n\n**A mejorar:** los notebooks no tienen conclusiones y dos de ellos fallan al ejecutarse desde cero." },
    { criterion: "10. Reproducibilidad y Mejores Prácticas (10%)", score: 60, feedback: "**Fortalezas:** dependencias fijadas y `.gitignore` correcto.\n\n**A mejorar:** no hay pruebas y `kedro run` falla en limpio porque falta un archivo de datos que no está documentado." },
];

const overallScore = report.reduce((acc, item) => acc + item.score, 0) / report.length;

export const SAMPLE_EVALUATION: EvaluationResult = {
  overallScore,
  finalChileanGrade: calculateChileanGrade(overallScore, 60),
  summary:
    'Proyecto Kedro bien estructurado, con un análisis exploratorio sólido y pipelines que se encadenan correctamente. Los puntos débiles están en la reproducibilidad (no corre en limpio y no tiene pruebas) y en una fuga de información en el escalado de variables.',
  professionalismSummary:
    'Código legible y ordenado, con commits descriptivos. Para un estándar profesional faltan pruebas automáticas, *docstrings* y notebooks que se ejecuten de principio a fin.',
  report,
};

/**
 * Versión en inglés del mismo caso ficticio: traducción fiel, con los mismos
 * criterios (en el mismo orden) y los mismos puntajes.
 */
const reportEn: EvaluationResult['report'] = [
    { criterion: "1. Kedro Project Structure and Configuration (10%)", score: 90, feedback: "**Strengths:** the project follows the Kedro template, with `conf/base` and `conf/local` cleanly separated and a complete `pyproject.toml`.\n\n**To improve:** `parameters.yml` mixes cleaning and modelling parameters; split them by pipeline." },
    { criterion: "2. Data Catalog Implementation (10%)", score: 80, feedback: "**Strengths:** the three raw datasets and the intermediate ones are declared in `catalog.yml` with the correct types.\n\n**To improve:** the `05_model_input` datasets are missing; today they are saved from a notebook and are not versioned." },
    { criterion: "3. Node and Function Development (10%)", score: 70, feedback: "**Strengths:** pure functions with clear names and *type hints*.\n\n**To improve:** `limpiar_ventas` does four different things in 80 lines. Split it up and add *docstrings*." },
    { criterion: "4. Pipeline Construction (10%)", score: 80, feedback: "**Strengths:** two registered pipelines (`data_engineering` and `feature_engineering`) with inputs and outputs chained correctly.\n\n**To improve:** there are no *tags* or *namespaces*, so a single stage cannot be run on its own." },
    { criterion: "5. Exploratory Data Analysis - EDA (10%)", score: 90, feedback: "**Strengths:** a complete EDA: distributions, correlations and missing-value analysis, each chart with its interpretation.\n\n**To improve:** outliers in `monto` are not checked." },
    { criterion: "6. Data Cleaning and Treatment (10%)", score: 70, feedback: "**Strengths:** imputation is justified column by column.\n\n**To improve:** duplicates are dropped without reporting how many there were, and dates are converted without validating their format." },
    { criterion: "7. Transformation and Feature Engineering (10%)", score: 60, feedback: "**Strengths:** the derived date features (month, day of the week) make sense for the problem.\n\n**To improve:** the scaler is fitted on the whole dataset before the train/test split: there is data leakage." },
    { criterion: "8. Target Identification for ML (10%)", score: 80, feedback: "**Strengths:** the classification and regression *targets* are defined and justified from the business side.\n\n**To improve:** class imbalance is not analysed." },
    { criterion: "9. Documentation and Notebooks (10%)", score: 70, feedback: "**Strengths:** the README explains how to install and run the project.\n\n**To improve:** the notebooks have no conclusions, and two of them fail when run from scratch." },
    { criterion: "10. Reproducibility and Best Practices (10%)", score: 60, feedback: "**Strengths:** pinned dependencies and a correct `.gitignore`.\n\n**To improve:** there are no tests, and `kedro run` fails on a clean checkout because of a data file that is missing and undocumented." },
];

export const SAMPLE_EVALUATION_EN: EvaluationResult = {
  overallScore,
  finalChileanGrade: SAMPLE_EVALUATION.finalChileanGrade,
  summary:
    'A well-structured Kedro project, with a solid exploratory analysis and pipelines that chain together correctly. The weak points are reproducibility (it does not run on a clean checkout and has no tests) and data leakage in feature scaling.',
  professionalismSummary:
    'Readable, tidy code with descriptive commits. To reach a professional standard it still needs automated tests, *docstrings* and notebooks that run from start to finish.',
  report: reportEn,
};

/** Informe de ejemplo en el idioma pedido. */
export const getSampleEvaluation = (lang: Lang): EvaluationResult =>
  lang === 'en' ? SAMPLE_EVALUATION_EN : SAMPLE_EVALUATION;

export const demoRepoName = (lang: Lang): string => (lang === 'en' ? DEMO_REPO_NAME_EN : DEMO_REPO_NAME);
