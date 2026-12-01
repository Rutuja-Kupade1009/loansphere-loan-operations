
import axios from "axios";

const API_URL = "http://localhost:8080/api/loan-applications";

// Get all applications with pagination and sorting
export const getAllLoanApplications = async (
    page = 0,
    size = 10,
    sortBy = "id",
    direction = "desc"
) => {
    const response = await axios.get(API_URL, {
        params: { page, size, sortBy, direction }
    });

    return response.data;
};

// Get application by ID
export const getLoanApplicationById = async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
};

// Search applications
export const searchLoanApplications = async (
    keyword,
    page = 0,
    size = 10
) => {
    const response = await axios.get(`${API_URL}/search`, {
        params: { keyword, page, size }
    });

    return response.data;
};

// Filter applications by status
export const getLoanApplicationsByStatus = async (
    status,
    page = 0,
    size = 10,
    sortBy = "id",
    direction = "desc"
) => {
    const response = await axios.get(`${API_URL}/filter`, {
        params: { status, page, size, sortBy, direction }
    });

    return response.data;
};

// Create new application
export const createLoanApplication = async (applicationData) => {
    const response = await axios.post(API_URL, applicationData);
    return response.data;
};

// Start application review
export const startApplicationReview = async (id) => {
    const response = await axios.patch(`${API_URL}/${id}/review`);
    return response.data;
};

// Approve application
export const approveLoanApplication = async (id, decisionRemarks) => {
    const response = await axios.patch(
        `${API_URL}/${id}/approve`,
        null,
        { params: { decisionRemarks } }
    );

    return response.data;
};

// Reject application
export const rejectLoanApplication = async (id, decisionRemarks) => {
    const response = await axios.patch(
        `${API_URL}/${id}/reject`,
        null,
        { params: { decisionRemarks } }
    );

    return response.data;
};
