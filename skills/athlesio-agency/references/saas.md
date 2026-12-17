# SaaS · From signup to recurring value

Define the recurring job, tenant boundary, owner/member roles, first value event and billing unit. Map each operation to role and tenant on the server. Derive tenant context from authenticated membership. Include tenant isolation in background tasks, exports, caches and object storage.

Implement one working flow from workspace creation to saved result and return visit. Use two synthetic tenants and verify each sees only its own records. For migrations specify ordering, compatibility, backup and recovery. Keep service secrets server-side.

Model trial, active, past-due and cancelled access explicitly. Verify signed billing events, deduplicate deliveries, handle out-of-order updates and reconcile provider state. Never unlock access based only on a checkout redirect. Use local billing fixtures until sandbox access is authorized.

Test invitations, revoked access, duplicate charges and failed payment recovery. Deliver a permission matrix, migration plan, tested slice, activation denominator and monthly contribution per paying workspace.
