# SLICKO Stage 10 – Integration Testing Pack

Start with `STAGE_10_INTEGRATION_TESTING_GUIDE.md`.

This pack contains:
- Updated seller application/admin approval integration test.
- Customer/seller/admin route-boundary security tests.
- Corrected review ObjectId route validation.
- Windows PowerShell backend test preflight script at `backend/scripts/stage10-preflight.ps1`.

Static validation completed: 108 backend JavaScript files pass `node --check`.

Jest, MongoDB transaction tests and mobile TypeScript compilation were not run in the packaging environment because dependencies and a local MongoDB service were unavailable. Follow the guide on the development machine using a disposable MongoDB test database.
