# Property Management System - Deployment Strategy

## Executive Summary

This document defines the deployment architecture, CI/CD pipelines, and operational procedures for the Property Management System in cloud-native environments.

---

## 1. Deployment Architecture

### 1.1 Infrastructure Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DEPLOYMENT ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         CLOUD PROVIDER                                   ││
│  │                    (AWS / GCP / Azure / Multi-cloud)                     ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                     │                                        │
│                                     ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      NETWORKING LAYER                                    ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ ││
│  │  │     VPC     │  │   Subnets   │  │  NAT GW     │  │  Load Balancers │ ││
│  │  │  (Isolated) │  │ (Public/Pvt)│  │             │  │   (ALB/NLB)     │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                     │                                        │
│                                     ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                    KUBERNETES CLUSTER                                    ││
│  │  ┌───────────────────────────────────────────────────────────────────┐  ││
│  │  │                     CONTROL PLANE                                  │  ││
│  │  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────────────┐  │  ││
│  │  │  │ API     │  │ etcd    │  │Scheduler│  │ Controller Manager  │  │  ││
│  │  │  │ Server  │  │         │  │         │  │                     │  │  ││
│  │  │  └─────────┘  └─────────┘  └─────────┘  └─────────────────────┘  │  ││
│  │  └───────────────────────────────────────────────────────────────────┘  ││
│  │                                                                          ││
│  │  ┌───────────────────────────────────────────────────────────────────┐  ││
│  │  │                      WORKER NODES                                  │  ││
│  │  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │  ││
│  │  │  │   Node 1    │  │   Node 2    │  │   Node N    │               │  ││
│  │  │  │ ┌─────────┐ │  │ ┌─────────┐ │  │ ┌─────────┐ │               │  ││
│  │  │  │ │  Pods   │ │  │ │  Pods   │ │  │ │  Pods   │ │               │  ││
│  │  │  │ │ ┌───┐   │ │  │ │ ┌───┐   │ │  │ │ ┌───┐   │ │               │  ││
│  │  │  │ │ │App│   │ │  │ │ │App│   │ │  │ │ │App│   │ │               │  ││
│  │  │  │ │ └───┘   │ │  │ │ └───┘   │ │  │ │ └───┘   │ │               │  ││
│  │  │  │ │ kubelet │ │  │ │ kubelet │ │  │ │ kubelet │ │               │  ││
│  │  │  │ │ kube-proxy│ │  │ │ kube-proxy│ │  │ │ kube-proxy│ │               │  ││
│  │  │  └─────────────┘ │  └─────────────┘ │  └─────────────┘               │  ││
│  │  └───────────────────────────────────────────────────────────────────┘  ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                     │                                        │
│                                     ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      DATA LAYER                                          ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ ││
│  │  │ PostgreSQL  │  │    Redis    │  │Elasticsearch│  │   ClickHouse    │ ││
│  │  │  Cluster    │  │   Cluster   │  │   Cluster   │  │    Cluster      │ ││
│  │  │ (Primary)   │  │  (Cache)    │  │   (Search)  │  │  (Analytics)    │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Environment Strategy

| Environment | Purpose | Data | Scaling | SLA |
|-------------|---------|------|---------|-----|
| **Development** | Feature development | Synthetic | 1 replica | None |
| **QA/Staging** | Testing, demos | Anonymized prod | 2 replicas | Best effort |
| **Production** | Live operations | Real data | 3+ replicas | 99.99% |
| **DR** | Disaster recovery | Replicated | Warm standby | RTO: 15min |

---

## 2. CI/CD Pipeline

### 2.1 Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CI/CD PIPELINE                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────┐                                                                │
│  │  Push   │                                                                │
│  │  Code   │                                                                │
│  └────┬────┘                                                                │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         BUILD STAGE                                    ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   ││
│  │  │   Checkout  │─►│   Install   │─►│    Lint     │─►│    Test     │   ││
│  │  │    Code     │  │   Deps      │  │   (ESLint)  │  │   (Jest)    │   ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └──────┬──────┘   ││
│  │                                                             │          ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌───────────────────────┐│          ││
│  │  │    Build    │─►│   Docker    │─►│   Security Scan       │◄┘          ││
│  │  │   (Vite)    │  │    Build    │  │   (Trivy/Snyk)        │            ││
│  │  └─────────────┘  └──────┬──────┘  └───────────────────────┘            ││
│  │                          │                                              ││
│  └──────────────────────────┼──────────────────────────────────────────────┘│
│                             │                                               │
│                             ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         DEPLOY STAGE                                   ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   ││
│  │  │   Push to   │─►│   Deploy    │─►│   Smoke     │─►│   E2E       │   ││
│  │  │   Registry  │  │  (Helm/K8s) │  │   Tests     │  │   Tests     │   ││
│  │  │  (ECR/ACR)  │  │             │  │             │  │  (Cypress)  │   ││
│  │  └─────────────┘  └──────┬──────┘  └─────────────┘  └──────┬──────┘   ││
│  │                          │                                  │          ││
│  │  ┌───────────────────────┘  ┌───────────────────────────────┘          ││
│  │  │                          │                                           ││
│  │  ▼                          ▼                                           ││
│  │  ┌─────────────┐  ┌─────────────────────┐                               ││
│  │  │   Notify    │  │   Rollback (if      │                               ││
│  │  │   (Slack)   │  │   failed)           │                               ││
│  │  └─────────────┘  └─────────────────────┘                               ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # Build and test
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run type-check

      - name: Test
        run: npm run test:ci

      - name: Build
        run: npm run build

      - name: Upload coverage
        uses: codecov/codecov-action@v3

  # Security scan
  security:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          format: 'sarif'
          output: 'trivy-results.sarif'

      - name: Upload Trivy scan results
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'

  # Build and push Docker image
  docker:
    runs-on: ubuntu-latest
    needs: [build, security]
    if: github.event_name == 'push'
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=sha,prefix={{branch}}-
            type=raw,value=latest,enable={{is_default_branch}}

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # Deploy to Kubernetes
  deploy:
    runs-on: ubuntu-latest
    needs: docker
    environment:
      name: ${{ github.ref == 'refs/heads/main' && 'production' || 'staging' }}
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup kubectl
        uses: azure/setup-kubectl@v3

      - name: Setup Helm
        uses: azure/setup-helm@v3

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Update kubeconfig
        run: aws eks update-kubeconfig --name pms-cluster

      - name: Deploy with Helm
        run: |
          helm upgrade --install pms ./helm/pms \
            --namespace ${{ github.ref == 'refs/heads/main' && 'production' || 'staging' }} \
            --set image.tag=${{ github.sha }} \
            --set environment=${{ github.ref == 'refs/heads/main' && 'production' || 'staging' }} \
            --wait --timeout 10m

      - name: Run smoke tests
        run: |
          kubectl run smoke-test \
            --image=curlimages/curl \
            --rm -i --restart=Never \
            -- curl -sf http://pms-api/health

      - name: Notify Slack
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": "Deployment ${{ job.status }}: ${{ github.ref }}"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
```

---

## 3. Kubernetes Configuration

### 3.1 Namespace Structure

```yaml
# namespaces.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: pms-production
  labels:
    environment: production
    app: pms
---
apiVersion: v1
kind: Namespace
metadata:
  name: pms-staging
  labels:
    environment: staging
    app: pms
---
apiVersion: v1
kind: Namespace
metadata:
  name: pms-monitoring
  labels:
    purpose: monitoring
```

### 3.2 Deployment Configuration

```yaml
# helm/pms/templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "pms.fullname" . }}-api
  labels:
    {{- include "pms.labels" . | nindent 4 }}
    app.kubernetes.io/component: api
spec:
  replicas: {{ .Values.api.replicas }}
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 0
  selector:
    matchLabels:
      {{- include "pms.selectorLabels" . | nindent 6 }}
      app.kubernetes.io/component: api
  template:
    metadata:
      labels:
        {{- include "pms.selectorLabels" . | nindent 8 }}
        app.kubernetes.io/component: api
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "3000"
        prometheus.io/path: "/metrics"
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      serviceAccountName: {{ include "pms.serviceAccountName" . }}
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 1000
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          imagePullPolicy: {{ .Values.image.pullPolicy }}
          ports:
            - name: http
              containerPort: 3000
              protocol: TCP
          env:
            - name: NODE_ENV
              value: {{ .Values.environment }}
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: {{ include "pms.fullname" . }}-db
                  key: url
            - name: REDIS_URL
              valueFrom:
                secretKeyRef:
                  name: {{ include "pms.fullname" . }}-redis
                  key: url
          envFrom:
            - configMapRef:
                name: {{ include "pms.fullname" . }}-config
          resources:
            {{- toYaml .Values.api.resources | nindent 12 }}
          livenessProbe:
            httpGet:
              path: /health/live
              port: http
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /health/ready
              port: http
            initialDelaySeconds: 5
            periodSeconds: 5
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir: {}
```

### 3.3 Horizontal Pod Autoscaler

```yaml
# helm/pms/templates/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: {{ include "pms.fullname" . }}-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: {{ include "pms.fullname" . }}-api
  minReplicas: {{ .Values.api.autoscaling.minReplicas }}
  maxReplicas: {{ .Values.api.autoscaling.maxReplicas }}
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
        - type: Percent
          value: 100
          periodSeconds: 15
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 10
          periodSeconds: 60
```

### 3.4 Service and Ingress

```yaml
# helm/pms/templates/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: {{ include "pms.fullname" . }}-api
  labels:
    {{- include "pms.labels" . | nindent 4 }}
spec:
  type: ClusterIP
  ports:
    - port: 80
      targetPort: http
      protocol: TCP
      name: http
  selector:
    {{- include "pms.selectorLabels" . | nindent 4 }}
    app.kubernetes.io/component: api
---
# helm/pms/templates/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ include "pms.fullname" . }}
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/rate-limit: "100"
spec:
  tls:
    - hosts:
        - {{ .Values.ingress.host }}
      secretName: {{ include "pms.fullname" . }}-tls
  rules:
    - host: {{ .Values.ingress.host }}
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: {{ include "pms.fullname" . }}-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: {{ include "pms.fullname" . }}-web
                port:
                  number: 80
```

---

## 4. Database Deployment

### 4.1 PostgreSQL with Patroni

```yaml
# postgres/patroni-statefulset.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: pms-production
spec:
  serviceName: postgres-headless
  replicas: 3
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: patroni/postgres:16
          ports:
            - containerPort: 5432
            - containerPort: 8008  # Patroni REST API
          env:
            - name: PATRONI_NAME
              valueFrom:
                fieldRef:
                  fieldPath: metadata.name
            - name: PATRONI_NAMESPACE
              value: pms-production
            - name: PATRONI_SCOPE
              value: pms-postgres
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: gp3
        resources:
          requests:
            storage: 100Gi
```

### 4.2 Backup Configuration

```yaml
# postgres/backup-cronjob.yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: postgres-backup
  namespace: pms-production
spec:
  schedule: "0 2 * * *"  # Daily at 2 AM
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: backup
              image: postgres:16-alpine
              command:
                - /bin/sh
                - -c
                - |
                  pg_dump $DATABASE_URL | gzip > /backup/pms-$(date +%Y%m%d).sql.gz
                  aws s3 cp /backup/pms-$(date +%Y%m%d).sql.gz s3://pms-backups/postgres/
                  # Keep only last 30 days
                  aws s3 ls s3://pms-backups/postgres/ | awk '$1 < "'$(date -d '30 days ago' +%Y-%m-%d)'" {print $4}' | xargs -I {} aws s3 rm s3://pms-backups/postgres/{}
              env:
                - name: DATABASE_URL
                  valueFrom:
                    secretKeyRef:
                      name: postgres-credentials
                      key: url
                - name: AWS_ACCESS_KEY_ID
                  valueFrom:
                    secretKeyRef:
                      name: aws-credentials
                      key: access-key
                - name: AWS_SECRET_ACCESS_KEY
                  valueFrom:
                    secretKeyRef:
                      name: aws-credentials
                      key: secret-key
              volumeMounts:
                - name: backup
                  mountPath: /backup
          volumes:
            - name: backup
              emptyDir: {}
          restartPolicy: OnFailure
```

---

## 5. Monitoring and Observability

### 5.1 Prometheus Configuration

```yaml
# monitoring/prometheus-config.yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'kubernetes-pods'
    kubernetes_sd_configs:
      - role: pod
        namespaces:
          names:
            - pms-production
            - pms-staging
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_path]
        action: replace
        target_label: __metrics_path__
        regex: (.+)
      - source_labels: [__address__, __meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        regex: ([^:]+)(?::\d+)?;(\d+)
        replacement: $1:$2
        target_label: __address__

  - job_name: 'postgres-exporter'
    static_configs:
      - targets: ['postgres-exporter:9187']

  - job_name: 'redis-exporter'
    static_configs:
      - targets: ['redis-exporter:9121']

alerting:
  alertmanagers:
    - static_configs:
        - targets: ['alertmanager:9093']

rule_files:
  - /etc/prometheus/rules/*.yml
```

### 5.2 Alerting Rules

```yaml
# monitoring/alert-rules.yml
groups:
  - name: pms-alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is above 5% for 5 minutes"

      - alert: HighLatency
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High latency detected"
          description: "95th percentile latency is above 500ms"

      - alert: DatabaseConnectionsHigh
        expr: pg_stat_activity_count > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Database connections high"
          description: "PostgreSQL connections are above 80"

      - alert: PodRestarting
        expr: rate(kube_pod_container_status_restarts_total[1h]) > 0
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Pod is restarting frequently"
          description: "Pod {{ $labels.pod }} has restarted in the last hour"
```

### 5.3 Grafana Dashboards

```json
{
  "dashboard": {
    "title": "PMS Application Dashboard",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{status}}"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "stat",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m])"
          }
        ]
      },
      {
        "title": "Response Time (p95)",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))"
          }
        ]
      },
      {
        "title": "Active Users",
        "type": "stat",
        "targets": [
          {
            "expr": "active_users_total"
          }
        ]
      }
    ]
  }
}
```

---

## 6. Disaster Recovery

### 6.1 DR Strategy

| Component | RTO | RPO | Strategy |
|-----------|-----|-----|----------|
| Application | 15 min | N/A | Multi-region deployment |
| PostgreSQL | 15 min | 5 min | Streaming replication |
| Redis | 5 min | 0 min | Redis Cluster |
| File Storage | 30 min | 0 min | Cross-region replication |

### 6.2 Failover Procedure

```bash
#!/bin/bash
# dr-failover.sh

ENVIRONMENT=$1
DR_REGION=$2

# 1. Update DNS to point to DR region
aws route53 change-resource-record-sets \
  --hosted-zone-id $HOSTED_ZONE_ID \
  --change-batch file://dns-failover.json

# 2. Promote PostgreSQL standby to primary
kubectl exec -it postgres-0 -- patronictl failover --master postgres-2

# 3. Scale up DR deployment
kubectl scale deployment pms-api --replicas=3 -n pms-production

# 4. Verify health
curl -sf https://api-dr.pms-platform.com/health || exit 1

# 5. Notify
slack-notify "DR failover completed for $ENVIRONMENT"
```

---

## Appendix: Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Security scan clean
- [ ] Database migrations reviewed
- [ ] Feature flags configured
- [ ] Rollback plan documented

### Deployment
- [ ] Deploy to staging first
- [ ] Run smoke tests
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Verify critical user flows

### Post-Deployment
- [ ] Monitor for 24 hours
- [ ] Check customer feedback
- [ ] Verify analytics
- [ ] Update runbooks
- [ ] Document lessons learned

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: DevOps Team*
