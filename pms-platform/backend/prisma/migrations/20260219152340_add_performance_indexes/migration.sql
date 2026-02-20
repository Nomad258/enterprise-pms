-- CreateIndex
CREATE INDEX "guests_tenant_id_is_vip_idx" ON "booking"."guests"("tenant_id", "is_vip");

-- CreateIndex
CREATE INDEX "guests_tenant_id_email_idx" ON "booking"."guests"("tenant_id", "email");

-- CreateIndex
CREATE INDEX "guests_email_idx" ON "booking"."guests"("email");

-- CreateIndex
CREATE INDEX "reservations_tenant_id_property_id_status_idx" ON "booking"."reservations"("tenant_id", "property_id", "status");

-- CreateIndex
CREATE INDEX "reservations_tenant_id_check_in_check_out_idx" ON "booking"."reservations"("tenant_id", "check_in", "check_out");

-- CreateIndex
CREATE INDEX "reservations_status_check_in_idx" ON "booking"."reservations"("status", "check_in");

-- CreateIndex
CREATE INDEX "users_tenant_id_status_idx" ON "identity"."users"("tenant_id", "status");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "identity"."users"("email");

-- CreateIndex
CREATE INDEX "properties_tenant_id_status_idx" ON "property"."properties"("tenant_id", "status");
