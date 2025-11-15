module.exports = {
  RECAUDO_SERVICES: [
    { url: 'http://localhost:8080/recaudo', errorRate: 0.9 },
    { url: 'http://localhost:8081/recaudo', errorRate: 0.0 },
    { url: 'http://localhost:8082/recaudo', errorRate: 0.0 },
  ],
  VERIFY_RECAUDO_URL: 'http://localhost:8083'
};