# AI Agent Product Template

This is the core AI agent product built by J&J Agency.

## Features
1. **Chat Widget** — Embeddable vanilla JS widget.
2. **Lead Qualification** — Collects visitor info via conversation.
3. **Appointment Booking** — Integrated booking flow.
4. **Knowledge Base** — Manage client-specific Q&A.
5. **Admin Dashboard** — View leads, appointments, and manage config.
6. **Direct Lead API** — Endpoint for capturing leads from web forms.

## API Endpoints

### Direct Lead Capture
- **POST** `/api/leads/capture`
- **Body**:
  ```json
  {
    "clientSlug": "jj-agency",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "123-456-7890",
    "service_interest": "AI Digital Employee",
    "needs": "Looking for a custom bot"
  }
  ```

## Development
1. Install dependencies: `npm install`
2. Start the server: `node backend/server.js`
3. Access the dashboard: `http://localhost:3000/admin.html`
