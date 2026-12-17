# E-commerce · From selection to confirmed order

Choose the existing catalog and checkout platform if available. Define the sellable variant, currency, inventory policy, shipping region, tax display, return terms and who owns fulfillment. Mark unresolved legal and tax configuration before launch. Use sandbox products for tests.

Implement selection → cart → quantity change → server-validated total → test checkout → order status. Keep display currency and integer minor units consistent. Never trust a browser-supplied price. Show stock and delivery surprises before commitment. Keep payment details in the provider's hosted flow.

Reconcile orders with verified provider events. Deduplicate order, payment and fulfillment separately. Test the final unit purchased concurrently, abandoned checkout, duplicate event, declined payment and refund. Never send real order emails or issue real refunds in a test.

Measure paid orders per eligible checkout and contribution after goods, provider fees, shipping subsidy, returns and acquisition. Deliver catalog mapping, working cart, sandbox evidence and launch blockers.
