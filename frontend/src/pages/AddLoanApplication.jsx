
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Box,
    Typography,
    Paper,
    TextField,
    MenuItem,
    Button,
    Grid,
    CircularProgress,
    Alert,
    Snackbar,
    Divider,
    InputAdornment
} from "@mui/material";

import {
    ArrowBack,
    Save,
    Person,
    AccountBalance,
    CurrencyRupee,
    CalendarMonth,
    Description
} from "@mui/icons-material";

import { getAllCustomers } from "../services/customerService";
import { getLoanProductsByStatus } from "../services/loanProductService";
import { createLoanApplication } from "../services/loanApplicationService";

function AddLoanApplication() {

    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [loanProducts, setLoanProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        customerId: "",
        loanProductId: "",
        requestedAmount: "",
        tenureMonths: "",
        remarks: ""
    });

    const [popup, setPopup] = useState({
        open: false,
        message: "",
        severity: "success"
    });

    const fieldSx = {
        "& .MuiOutlinedInput-root": {
            borderRadius: 2,
            backgroundColor: "#fff",
            minHeight: 52,
            "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "#2563eb"
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "#2563eb",
                borderWidth: 2
            }
        },
        "& .MuiInputLabel-root.Mui-focused": {
            color: "#2563eb"
        }
    };

    // Load customers and active loan products
    useEffect(() => {

        const fetchDropdownData = async () => {

            try {

                setLoading(true);
                setError("");

                const [customerResponse, productResponse] =
                    await Promise.all([
                        getAllCustomers(),
                        getLoanProductsByStatus(
                            true, 0, 100, "id", "asc"
                        )
                    ]);

                setCustomers(
                    Array.isArray(customerResponse)
                        ? customerResponse
                        : customerResponse.content || []
                );

                setLoanProducts(
                    Array.isArray(productResponse)
                        ? productResponse
                        : productResponse.content || []
                );

            } catch (err) {

                console.error(err);
                setError(
                    "Unable to load customers or loan products. Please try again."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDropdownData();

    }, []);

    const selectedProduct = loanProducts.find(
        (product) =>
            String(product.id) === String(formData.loanProductId)
    );

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const showPopup = (message, severity = "success") => {
        setPopup({
            open: true,
            message,
            severity
        });
    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (!formData.customerId) {
            showPopup("Please select a customer.", "error");
            return;
        }

        if (!formData.loanProductId || !selectedProduct) {
            showPopup("Please select a loan product.", "error");
            return;
        }

        const amount = Number(formData.requestedAmount);
        const tenure = Number(formData.tenureMonths);

        if (!formData.requestedAmount || !Number.isFinite(amount) || amount <= 0) {
            showPopup("Please enter a valid loan amount.", "error");
            return;
        }

        if (!Number.isInteger(tenure) || tenure <= 0) {
            showPopup("Please enter a valid tenure in months.", "error");
            return;
        }

        if (
            amount < Number(selectedProduct.minLoanAmount) ||
            amount > Number(selectedProduct.maxLoanAmount)
        ) {
            showPopup(
                `Amount must be between ₹${Number(
                    selectedProduct.minLoanAmount
                ).toLocaleString("en-IN")} and ₹${Number(
                    selectedProduct.maxLoanAmount
                ).toLocaleString("en-IN")}.`,
                "error"
            );
            return;
        }

        if (
            tenure < Number(selectedProduct.minTenure) ||
            tenure > Number(selectedProduct.maxTenure)
        ) {
            showPopup(
                `Tenure must be between ${selectedProduct.minTenure} and ${selectedProduct.maxTenure} months.`,
                "error"
            );
            return;
        }

        const applicationData = {
            customerId: Number(formData.customerId),
            loanProductId: Number(formData.loanProductId),
            requestedAmount: amount,
            tenureMonths: tenure,
            remarks: formData.remarks.trim()
        };

        try {

            setSubmitting(true);

            const response = await createLoanApplication(applicationData);

            showPopup(
                `Application ${response.applicationNumber} created successfully!`
            );

            setTimeout(() => {
                navigate("/applications");
            }, 1200);

        } catch (err) {

            console.error(err);

            showPopup(
                err.response?.data?.message ||
                "Failed to create loan application.",
                "error"
            );

        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <Box className="application-loading">
                <CircularProgress />
                <Typography color="text.secondary">
                    Loading application form...
                </Typography>
            </Box>
        );
    }

    return (

        <Box className="application-page">
            <Box className="application-content">

                {/* Page Header */}
                <Box className="application-page-header">

                    <Box>
                        <Typography className="application-title">
                            Add Loan Application
                        </Typography>

                        <Typography className="application-subtitle">
                            Create and submit a new customer loan request.
                        </Typography>
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate("/applications")}
                        className="application-back-button"
                    >
                        Back to Applications
                    </Button>

                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                {/* Form Card */}
                <Paper
                    elevation={0}
                    className="application-form-card"
                >

                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                    >

                        {/* Applicant Information */}
                        <Box className="application-section">

                            <Box className="application-section-heading">
                                <Box className="application-section-icon">
                                    <Person />
                                </Box>

                                <Box>
                                    <Typography className="application-section-title">
                                        Applicant Information
                                    </Typography>

                                    <Typography className="application-section-description">
                                        Select the customer applying for the loan.
                                    </Typography>
                                </Box>
                            </Box>

                            <Grid container spacing={3}>

                                <Grid item xs={12} md={8}>
                                    <TextField
                                        select
                                        fullWidth
                                        required
                                        label="Select Customer"
                                        name="customerId"
                                        value={formData.customerId}
                                        onChange={handleChange}
                                        disabled={customers.length === 0}
                                        sx={fieldSx}
                                        helperText={
                                            customers.length === 0
                                                ? "No customers available. Add a customer first."
                                                : "Choose an existing customer."
                                        }
                                    >
                                        {customers.map((customer) => (
                                            <MenuItem
                                                key={customer.id}
                                                value={customer.id}
                                            >
                                                {customer.firstName} {customer.lastName}
                                                {" - "}
                                                {customer.email}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>

                            </Grid>

                        </Box>

                        <Divider className="application-divider" />

                        {/* Loan Details */}
                        <Box className="application-section">

                            <Box className="application-section-heading">
                                <Box className="application-section-icon">
                                    <AccountBalance />
                                </Box>

                                <Box>
                                    <Typography className="application-section-title">
                                        Loan Details
                                    </Typography>

                                    <Typography className="application-section-description">
                                        Select a loan product and enter requested loan details.
                                    </Typography>
                                </Box>
                            </Box>

                            <Grid container spacing={3}>

                                {/* Product */}
                                <Grid item xs={12} md={8}>
                                    <TextField
                                        select
                                        fullWidth
                                        required
                                        label="Select Loan Product"
                                        name="loanProductId"
                                        value={formData.loanProductId}
                                        onChange={(event) => {
                                            setFormData((previous) => ({
                                                ...previous,
                                                loanProductId: event.target.value,
                                                requestedAmount: "",
                                                tenureMonths: ""
                                            }));
                                        }}
                                        disabled={loanProducts.length === 0}
                                        sx={fieldSx}
                                        helperText={
                                            loanProducts.length === 0
                                                ? "No active products available."
                                                : "Only active loan products are displayed."
                                        }
                                    >
                                        {loanProducts.map((product) => (
                                            <MenuItem
                                                key={product.id}
                                                value={product.id}
                                            >
                                                {product.productName}
                                                {" ("}
                                                {product.productCode}
                                                {")"}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>

                                {/* Product Limits */}
                                {selectedProduct && (
                                    <Grid item xs={12}>
                                        <Paper
                                            elevation={0}
                                            className="product-limit-card"
                                        >
                                            <Typography className="product-limit-title">
                                                Selected Product Information
                                            </Typography>

                                            <Grid container spacing={2} mt={0.5}>

                                                <Grid item xs={12} sm={4}>
                                                    <Typography className="product-limit-label">
                                                        Loan Amount Range
                                                    </Typography>

                                                    <Typography className="product-limit-value">
                                                        ₹{Number(
                                                            selectedProduct.minLoanAmount
                                                        ).toLocaleString("en-IN")}
                                                        {" - ₹"}
                                                        {Number(
                                                            selectedProduct.maxLoanAmount
                                                        ).toLocaleString("en-IN")}
                                                    </Typography>
                                                </Grid>

                                                <Grid item xs={12} sm={4}>
                                                    <Typography className="product-limit-label">
                                                        Tenure Range
                                                    </Typography>

                                                    <Typography className="product-limit-value">
                                                        {selectedProduct.minTenure}
                                                        {" - "}
                                                        {selectedProduct.maxTenure} months
                                                    </Typography>
                                                </Grid>

                                                <Grid item xs={12} sm={4}>
                                                    <Typography className="product-limit-label">
                                                        Interest Rate
                                                    </Typography>

                                                    <Typography className="product-limit-value">
                                                        {selectedProduct.interestRate}%
                                                    </Typography>
                                                </Grid>

                                            </Grid>
                                        </Paper>
                                    </Grid>
                                )}

                                {/* Amount */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        required
                                        type="number"
                                        label="Requested Loan Amount"
                                        name="requestedAmount"
                                        value={formData.requestedAmount}
                                        onChange={handleChange}
                                        sx={fieldSx}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    ₹
                                                </InputAdornment>
                                            )
                                        }}
                                        inputProps={{
                                            min: selectedProduct?.minLoanAmount || 0,
                                            max: selectedProduct?.maxLoanAmount,
                                            step: "0.01"
                                        }}
                                        helperText="Enter the amount requested by the customer."
                                    />
                                </Grid>

                                {/* Tenure */}
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        required
                                        type="number"
                                        label="Loan Tenure"
                                        name="tenureMonths"
                                        value={formData.tenureMonths}
                                        onChange={handleChange}
                                        sx={fieldSx}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    Months
                                                </InputAdornment>
                                            )
                                        }}
                                        inputProps={{
                                            min: selectedProduct?.minTenure || 1,
                                            max: selectedProduct?.maxTenure,
                                            step: 1
                                        }}
                                        helperText="Enter the repayment period in months."
                                    />
                                </Grid>

                            </Grid>

                        </Box>

                        <Divider className="application-divider" />

                        {/* Remarks */}
                        <Box className="application-section">

                            <Box className="application-section-heading">
                                <Box className="application-section-icon">
                                    <Description />
                                </Box>

                                <Box>
                                    <Typography className="application-section-title">
                                        Additional Information
                                    </Typography>

                                    <Typography className="application-section-description">
                                        Add optional remarks about this application.
                                    </Typography>
                                </Box>
                            </Box>

                            <TextField
                                fullWidth
                                multiline
                                minRows={3}
                                maxRows={4}
                                label="Application Remarks"
                                name="remarks"
                                value={formData.remarks}
                                onChange={handleChange}
                                sx={fieldSx}
                                inputProps={{ maxLength: 500 }}
                                helperText={`${formData.remarks.length}/500 characters`}
                            />

                        </Box>

                        {/* Footer */}
                        <Box className="application-form-footer">

                            <Button
                                variant="outlined"
                                onClick={() => navigate("/applications")}
                                className="application-cancel-button"
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<Save />}
                                disabled={
                                    submitting ||
                                    customers.length === 0 ||
                                    loanProducts.length === 0
                                }
                                className="application-submit-button"
                            >
                                {submitting
                                    ? "Submitting..."
                                    : "Submit Application"}
                            </Button>

                        </Box>

                    </Box>

                </Paper>

                {/* Snackbar */}
                <Snackbar
                    open={popup.open}
                    autoHideDuration={4000}
                    onClose={() =>
                        setPopup((previous) => ({
                            ...previous,
                            open: false
                        }))
                    }
                    anchorOrigin={{
                        vertical: "top",
                        horizontal: "right"
                    }}
                >
                    <Alert
                        severity={popup.severity}
                        variant="filled"
                        onClose={() =>
                            setPopup((previous) => ({
                                ...previous,
                                open: false
                            }))
                        }
                    >
                        {popup.message}
                    </Alert>
                </Snackbar>

            </Box>
        </Box>
    );
}

export default AddLoanApplication;
