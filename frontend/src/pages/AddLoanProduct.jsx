
import { useState } from "react";
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    Grid,
    Snackbar,
    Alert,
    InputAdornment
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import { createLoanProduct } from "../services/loanProductService";

function AddLoanProduct() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        productName: "",
        productCode: "",
        description: "",
        minLoanAmount: "",
        maxLoanAmount: "",
        interestRate: "",
        minTenure: "",
        maxTenure: "",
        processingFee: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [popup, setPopup] = useState({
        open: false,
        message: "",
        severity: "error"
    });
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };
    const showPopup = (message, severity = "error") => {
        setPopup({
            open: true,
            message,
            severity
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        // Required field validation
        if (
            !formData.productName.trim() ||
            !formData.productCode.trim() ||
            !formData.minLoanAmount ||
            !formData.maxLoanAmount ||
            !formData.interestRate ||
            !formData.minTenure ||
            !formData.maxTenure ||
            !formData.processingFee
        ) {
            showPopup("Please fill in all required fields.");
            return;
        }

        // Loan amount validation
        if (Number(formData.minLoanAmount) <= 0 ||
            Number(formData.maxLoanAmount) <= 0) {
            showPopup("Loan amounts must be greater than zero.");
            return;
        }

        if (Number(formData.minLoanAmount) > Number(formData.maxLoanAmount)) {
            showPopup("Minimum loan amount cannot exceed maximum loan amount.");
            return;
        }

        // Interest rate validation
        if (Number(formData.interestRate) <= 0 ||
            Number(formData.interestRate) > 100) {
            showPopup("Interest rate must be greater than 0 and at most 100%.");
            return;
        }

        // Tenure validation
        if (Number(formData.minTenure) < 1 ||
            Number(formData.maxTenure) < 1) {
            showPopup("Loan tenure must be at least 1 month.");
            return;
        }

        if (Number(formData.minTenure) > Number(formData.maxTenure)) {
            showPopup("Minimum tenure cannot exceed maximum tenure.");
            return;
        }

        if (Number(formData.processingFee) < 0) {
            showPopup("Processing fee cannot be negative.");
            return;
        }
        try {
            showPopup("");
            setSuccess("");

            const productData = {
                ...formData,
                minLoanAmount: Number(formData.minLoanAmount),
                maxLoanAmount: Number(formData.maxLoanAmount),
                interestRate: Number(formData.interestRate),
                minTenure: Number(formData.minTenure),
                maxTenure: Number(formData.maxTenure),
                processingFee: Number(formData.processingFee)
            };

            await createLoanProduct(productData);

            showPopup("Loan product created successfully!", "success");
            setFormData({
                productName: "",
                productCode: "",
                description: "",
                minLoanAmount: "",
                maxLoanAmount: "",
                interestRate: "",
                minTenure: "",
                maxTenure: "",
                processingFee: ""
            });

        } catch (err) {
            showPopup(
                err.response?.data?.message ||
                "Failed to create loan product."
            );
        }
    };


    return (
        <Box sx={{
            minHeight: "100vh",
            backgroundColor: "#f5f7fb",
            p: { xs: 2, md: 4 }
        }}>
            <Box sx={{ maxWidth: "1000px", mx: "auto" }}>

                <Typography variant="h4" fontWeight="700" color="#172b4d" mb={1}>
                    Add Loan Product
                </Typography>

                <Typography color="text.secondary" mb={3}>
                    Configure a new loan product for your customers.
                </Typography>

                <Paper elevation={0} sx={{
                    p: { xs: 2, md: 4 },
                    borderRadius: 3,
                    border: "1px solid #e5eaf2",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
                }}>

                    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
                    {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

                    <Box component="form" onSubmit={handleSubmit}>

                        <Typography variant="h6" fontWeight="600" mb={2}>
                            Basic Information
                        </Typography>

                        <Grid container spacing={3}>
                            {[
                                { name: "productName", label: "Product Name", type: "text" },
                                { name: "productCode", label: "Product Code", type: "text" }
                            ].map((field) => (
                                <Grid item xs={12} sm={6} key={field.name}>
                                    <TextField
                                        fullWidth required
                                        name={field.name}
                                        label={field.label}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                    />
                                </Grid>
                            ))}

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth multiline minRows={2}
                                    maxRows={2}
                                    name="description"
                                    label="Product Description"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                            </Grid>
                        </Grid>

                        <Typography variant="h6" fontWeight="600" mt={4} mb={2}>
                            Loan Configuration
                        </Typography>

                        <Grid container spacing={3}>
                            {[
                                { name: "minLoanAmount", label: "Minimum Loan Amount", suffix: "₹" },
                                { name: "maxLoanAmount", label: "Maximum Loan Amount", suffix: "₹" },
                                { name: "interestRate", label: "Interest Rate", suffix: "%" },
                                { name: "processingFee", label: "Processing Fee", suffix: "₹" },
                                { name: "minTenure", label: "Minimum Tenure", suffix: "Months" },
                                { name: "maxTenure", label: "Maximum Tenure", suffix: "Months" }
                            ].map((field) => (
                                <Grid item xs={12} sm={6} key={field.name}>
                                    <TextField
                                        fullWidth required
                                        type="number"
                                        name={field.name}
                                        label={field.label}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                        inputProps={{ min: 0, step: "any" }}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    {field.suffix}
                                                </InputAdornment>
                                            )
                                        }}
                                    />
                                </Grid>
                            ))}
                        </Grid>

                        <Box sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 2,
                            mt: 4
                        }}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={() => navigate("/loan-products")}
                                sx={{ px: 4, py: 1.2, borderRadius: 2 }}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                variant="contained"
                                sx={{
                                    px: 4,
                                    py: 1.2,
                                    borderRadius: 2,
                                    backgroundColor: "#2563eb",
                                    fontWeight: 600,
                                    "&:hover": { backgroundColor: "#1d4ed8" }
                                }}
                            >
                                Create Loan Product
                            </Button>
                        </Box>

                    </Box>
                </Paper>
            </Box>
            <Snackbar
                open={popup.open}
                autoHideDuration={4000}
                onClose={() => setPopup({ ...popup, open: false })}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert
                    onClose={() => setPopup({ ...popup, open: false })}
                    severity={popup.severity}
                    variant="filled"
                    sx={{ width: "100%" }}
                >
                    {popup.message}
                </Alert>
            </Snackbar>
        </Box>

    );

}

export default AddLoanProduct;
