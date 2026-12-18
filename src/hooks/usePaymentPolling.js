import { useEffect } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "";

const normalizeStatus = (status) =>
  String(status || "").trim().toLowerCase();

const usePaymentPolling = ({
  transactionId,
  type,               // "ticket" | "venue" | "service" | "performance"
  onSuccess,
  onFailure,
  onTimeout,
  pollingInterval = 15000,
  timeoutLimit = 90000,
  pollingKey,
}) => {
  useEffect(() => {
    if (!transactionId || !type) return;

    const startTime = Date.now();
    let stopped = false;
    let timeoutId;

    // Map type → status endpoint
    const STATUS_ENDPOINTS = {
      ticket: `${API_URL}/api/ticket_purchases/status/${transactionId}`,
      venue: `${API_URL}/api/venue_bookings/status/${transactionId}`,
      performance: `${API_URL}/api/performance_bookings/status/${transactionId}`,
      service: `${API_URL}/api/service_bookings/status/${transactionId}`,
    };

    const stop = () => {
      stopped = true;
      if (timeoutId) clearTimeout(timeoutId);
    };

    const handleStatus = (data) => {
      const status = normalizeStatus(data?.status);

      if (status === "success") {
        stop();
        onSuccess(data.mpesaCode);
        return true;
      }

      if (status === "failed") {
        stop();
        onFailure(data.reason);
        return true;
      }

      return false;
    };

    const queryProvider = async (checkoutRequestId) => {
      if (!checkoutRequestId) {
        onTimeout();
        return;
      }

      try {
        const res = await axios.post(`${API_URL}/api/mpesa/query`, {
          checkoutRequestId,
        });

        if (!handleStatus(res.data)) {
          onTimeout();
        }
      } catch (err) {
        console.error("Payment provider query error:", err);
        onTimeout();
      }
    };

    const poll = async () => {
      if (stopped) return;

      try {
        const res = await axios.get(STATUS_ENDPOINTS[type]);
        if (handleStatus(res.data)) return;

        if (Date.now() - startTime >= timeoutLimit) {
          stop();
          await queryProvider(res.data.checkoutRequestId);
          return;
        }

        timeoutId = setTimeout(poll, pollingInterval);
      } catch (err) {
        console.error("Payment polling error:", err);

        if (Date.now() - startTime >= timeoutLimit) {
          stop();
          onTimeout();
          return;
        }

        timeoutId = setTimeout(poll, pollingInterval);
      }
    };

    timeoutId = setTimeout(poll, pollingInterval);

    return stop;
  }, [
    transactionId,
    type,
    pollingInterval,
    timeoutLimit,
    onSuccess,
    onFailure,
    onTimeout,
    pollingKey,
  ]);
};

export default usePaymentPolling;
