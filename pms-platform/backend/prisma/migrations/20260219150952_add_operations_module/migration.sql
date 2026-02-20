-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "operations";

-- CreateTable
CREATE TABLE "operations"."housekeeping_tasks" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "unit_id" TEXT NOT NULL,
    "task_type" TEXT NOT NULL DEFAULT 'cleaning',
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "assigned_to" TEXT,
    "assigned_at" TIMESTAMP(3),
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "estimated_duration" INTEGER,
    "actual_duration" INTEGER,
    "notes" TEXT,
    "completion_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "housekeeping_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operations"."maintenance_requests" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "unit_id" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "status" TEXT NOT NULL DEFAULT 'reported',
    "reported_by" TEXT NOT NULL,
    "reported_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assigned_to" TEXT,
    "assigned_at" TIMESTAMP(3),
    "scheduled_for" TIMESTAMP(3),
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "estimated_cost" DECIMAL(65,30),
    "actual_cost" DECIMAL(65,30),
    "work_notes" TEXT,
    "completion_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maintenance_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "housekeeping_tasks_tenant_id_property_id_status_idx" ON "operations"."housekeeping_tasks"("tenant_id", "property_id", "status");

-- CreateIndex
CREATE INDEX "housekeeping_tasks_unit_id_status_idx" ON "operations"."housekeeping_tasks"("unit_id", "status");

-- CreateIndex
CREATE INDEX "maintenance_requests_tenant_id_property_id_status_idx" ON "operations"."maintenance_requests"("tenant_id", "property_id", "status");

-- CreateIndex
CREATE INDEX "maintenance_requests_unit_id_status_idx" ON "operations"."maintenance_requests"("unit_id", "status");

-- CreateIndex
CREATE INDEX "maintenance_requests_priority_status_idx" ON "operations"."maintenance_requests"("priority", "status");
