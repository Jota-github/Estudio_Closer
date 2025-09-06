-- Inserir cliente de teste
INSERT INTO "Client" (id, "firstName", "lastName", email, phone, street, city, state, "zipCode", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(),
  'Maria',
  'Silva',
  'maria@test.com',
  '(11) 99999-9999',
  'Rua Teste 123',
  'São Paulo',
  'SP',
  '01234-567',
  NOW(),
  NOW()
);

-- Inserir sessão de teste
INSERT INTO "Session" (id, status, "serviceType", "photoDeliveryStatus", "clientId", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'COMPLETED',
  'CASAMENTO',
  'DELIVERED',
  (SELECT id FROM "Client" WHERE email = 'maria@test.com'),
  NOW(),
  NOW()
);

-- Inserir pagamentos de cartão de crédito (parcelados)
INSERT INTO "Payment" (id, amount, status, method, "sessionId", "clientId", "installmentNumber", "totalInstallments", "dueDate", "createdAt", "updatedAt")
VALUES 
(
  gen_random_uuid(),
  1200.00,
  'COMPLETED',
  'CREDIT_CARD',
  (SELECT id FROM "Session" WHERE "clientId" = (SELECT id FROM "Client" WHERE email = 'maria@test.com')),
  (SELECT id FROM "Client" WHERE email = 'maria@test.com'),
  1,
  3,
  '2025-07-06',
  '2025-07-06',
  NOW()
),
(
  gen_random_uuid(),
  1200.00,
  'COMPLETED',
  'CREDIT_CARD',
  (SELECT id FROM "Session" WHERE "clientId" = (SELECT id FROM "Client" WHERE email = 'maria@test.com')),
  (SELECT id FROM "Client" WHERE email = 'maria@test.com'),
  2,
  3,
  '2025-08-06',
  '2025-08-06',
  NOW()
),
(
  gen_random_uuid(),
  1200.00,
  'PENDING',
  'CREDIT_CARD',
  (SELECT id FROM "Session" WHERE "clientId" = (SELECT id FROM "Client" WHERE email = 'maria@test.com')),
  (SELECT id FROM "Client" WHERE email = 'maria@test.com'),
  3,
  3,
  '2025-09-06',
  NOW(),
  NOW()
);
