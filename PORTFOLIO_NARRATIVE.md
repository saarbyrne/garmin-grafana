# Rehabilitating Through Infrastructure: A Health Data Autonomy Project

## The Injury That Became a Technical Challenge

When my Achilles tendon tore, the physiotherapy protocol demanded something I didn't possess: granular, longitudinal insight into my biomechanical recovery. Garmin's walled garden offered superficial dashboards—sufficient for recreational athletes, inadequate for someone attempting to reverse-engineer their healing trajectory. I needed measurement density. I needed historical comparison. I needed the data sovereignty to construct my own analytical framework.

The conventional path would involve subscribing to Garmin's premium tier, accepting their predetermined visualizations, and hoping their algorithms aligned with my rehabilitation needs. Instead, I chose to architect my own infrastructure.

## Orchestrating Distributed Systems Without Traditional Code

This project emerged from a deliberate constraint: I don't write production code. What I *do* is design systems—identifying integration points, understanding API contracts, orchestrating containerized services, and constructing data pipelines that function as coherent wholes.

The technical architecture synthesizes five distinct domains:

**Garmin Connect** serves as the source of truth, capturing physiological telemetry from wearable hardware at sub-minute resolution. **Docker** provides containerized isolation, ensuring reproducible deployments across heterogeneous environments. **InfluxDB** functions as the time-series persistence layer, optimized for the append-heavy, query-intensive access patterns inherent to health metrics. **Grafana** renders this numerical substrate into intelligible visualizations—heatmaps of circadian patterns, multi-axis correlations between stress and recovery, longitudinal trends in cardiovascular adaptation. **n8n** orchestrates the automation layer, triggering workflows based on threshold violations and temporal schedules. **AI models** (accessible via API endpoints) perform pattern recognition on exported datasets, surfacing insights invisible to manual inspection.

The implementation required no application code. Instead, I composed these services through configuration: Docker Compose manifests defining network topologies, environment variables parameterizing authentication flows, volume mounts ensuring data persistence, and cron expressions scheduling incremental synchronization.

## The Email Decision: Friction Reduction as Design Philosophy

Early iterations required active monitoring—opening Grafana, navigating to dashboards, interpreting panels. This introduced cognitive overhead precisely when I needed it least: during recovery periods when energy reserves were depleted.

The solution was architectural, not algorithmic. By configuring n8n workflows to monitor InfluxDB for anomalous patterns—heart rate variability deviations, sleep fragmentation spikes, unexpected load-bearing asymmetry—I could push notifications to email. Not app notifications (which I silence). Not dashboard alerts (which require context-switching). Email: ubiquitous, persistent, searchable.

This represented a design conviction: *convenience is not frivolity; it is the determinant of system adoption*. A sophisticated dashboard that demands deliberate engagement will be underutilized. An email that arrives contextually, requiring no action beyond reading, will be consumed.

The entire infrastructure operates on this principle. Setup demanded sustained technical effort—understanding OAuth token persistence, debugging InfluxDB schema mismatches, configuring Grafana templating variables—but daily operation requires nothing. The system fetches, stores, visualizes, and alerts autonomously. Convenience as emergent property of thoughtful architecture.

## What This Demonstrates

This project isn't notable because it's technically unprecedented—every component is open-source, well-documented, and widely deployed. It's notable because it demonstrates **systems thinking in service of personal need**.

Non-technical observers see a health dashboard. What it actually represents:

- **API literacy**: Understanding how Garmin's undocumented endpoints expose data, how to authenticate against OAuth2 flows, how rate limiting influences bulk retrieval strategies.
- **Infrastructure orchestration**: Composing six independent services into a coherent pipeline, managing container lifecycles, ensuring graceful failure handling.
- **Data modeling**: Structuring time-series measurements for efficient querying, designing retention policies balancing storage costs against analytical granularity.
- **Integration design**: Bridging stateless APIs, stateful databases, visualization layers, and notification systems through declarative configuration.
- **Automation architecture**: Constructing workflows that trigger conditionally, fail gracefully, and operate unattended for months.

The Achilles healed, eventually. The infrastructure remains, now tracking not injury recovery but performance optimization. Resting heart rate trending downward. HRV volatility decreasing. Sleep regularity improving.

The irony: building this system taught me more about my body's data signature than any medical professional had articulated. Not because doctors lack expertise, but because they lack the tooling to conduct this level of individualized analysis at scale. I built that tooling. For an audience of one.

---

**Technical Stack**: Docker, InfluxDB (time-series database), Grafana (visualization), Garmin Connect API, n8n (workflow automation), OpenAI API (pattern analysis)

**Challenge**: Create autonomous health analytics infrastructure without writing application code

**Solution**: Orchestrated distributed services through configuration, prioritizing operational convenience as a first-class design requirement

**Repository**: [github.com/saarbyrne/garmin-grafana](https://github.com/saarbyrne/garmin-grafana)
