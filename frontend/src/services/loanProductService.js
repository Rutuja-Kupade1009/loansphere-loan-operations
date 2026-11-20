import axios from "axios";

const API_URL = "http://localhost:8080/api/loan-products";

export const getAllLoanProducts = async (
    page = 0,
    size = 10,
    sortBy = "id",
    direction = "asc"
) => {
    const response = await axios.get(API_URL, {
        params: { page, size, sortBy, direction }
    });

    return response.data;
};
export const searchLoanProducts = async (keyword) => {
    const response = await axios.get(`${API_URL}/search`, {
        params: { keyword }
    });

    return response.data;
};
export const createLoanProduct = async (productData) => {
    const response = await axios.post(API_URL, productData);
    return response.data;
};
export const updateLoanProduct = async (id, productData) => {
    const response = await axios.put(`${API_URL}/${id}`, productData);
    return response.data;
};
export const getLoanProductById = async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
};
export const deleteLoanProduct = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
};
export const updateLoanProductStatus = async (id, active) => {
    const response = await axios.patch(`${API_URL}/${id}/status`, null, {
        params: { active }
    });
    return response.data;
};
export const getLoanProductsByStatus = async (
    active,
    page = 0,
    size = 10,
    sortBy = "id",
    direction = "asc"
) => {
    const response = await axios.get(`${API_URL}/filter`, {
        params: { active, page, size, sortBy, direction }
    });

    return response.data;
};
export const searchLoanProductsByStatus = async (
    active,
    keyword = "",
    page = 0,
    size = 10,
    sortBy = "id",
    direction = "asc"
) => {
    const response = await axios.get(`${API_URL}/search-filter`, {
        params: {
            active,
            keyword,
            page,
            size,
            sortBy,
            direction
        }
    });

    return response.data;
};