
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    Grid,
    CircularProgress,
    InputAdornment,
    Snackbar,
    Alert
} from "@mui/material";

import {
    getLoanProductById,
    updateLoanProduct
} from "../services/loanProductService";

function EditLoanProduct() {
    const { id } = useParams();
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

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [popup, setPopup] = useState({
        open: false,
        message: "",
        severity: "error"
    });

    const showPopup = (message, severity = "error") => {
        setPopup({
            open: true,
            message,
            severity
        });
    };

    useEffect(() => {
        const fetchLoanProduct = async () => {
            try {
                const data = await getLoanProductById(id);

                setFormData({
                    productName: data.productName || "",
                    productCode: data.productCode || "",
                    description: data.description || "",
                    minLoanAmount: data.minLoanAmount ?? "",
                    maxLoanAmount: data.maxLoanAmount ?? "",
                    interestRate: data.interestRate ?? "",
                    minTenure: data.minTenure ?? "",
                    maxTenure: data.maxTenure ?? "",
                    processingFee: data.processingFee ?? ""
                });
            } catch (err) {
                setLoadError("Failed to load loan product details.");
            } finally {
                setLoading(false);
            }
        };

        fetchLoanProduct();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Required field validation
        if (
            !formData.productName.trim() ||
            !formData.productCode.trim() ||
            formData.minLoanAmount === "" ||
            formData.maxLoanAmount === "" ||
            formData.interestRate === "" ||
            formData.minTenure === "" ||
            formData.maxTenure === "" ||
            formData.processingFee === ""
        ) {
            showPopup("Please fill in all required fields.");
            return;
        }

        // Loan amount validation
        if (
            Number(formData.minLoanAmount) <= 0 ||
            Number(formData.maxLoanAmount) <= 0
        ) {
            showPopup("Loan amounts must be greater than zero.");
            return;
        }

        if (
            Number(formData.minLoanAmount) >
            Number(formData.maxLoanAmount)
        ) {
            showPopup(
                "Minimum loan amount cannot exceed maximum loan amount."
            );
            return;
        }

        // Interest rate validation
        if (
            Number(formData.interestRate) <= 0 ||
            Number(formData.interestRate) > 100
        ) {
            showPopup(
                "Interest rate must be greater than 0 and at most 100%."
            );
            return;
        }

        // Tenure validation
        if (
            Number(formData.minTenure) < 1 ||
            Number(formData.maxTenure) < 1
        ) {
            showPopup("Loan tenure must be at least 1 month.");
            return;
        }

        if (
            Number(formData.minTenure) >
            Number(formData.maxTenure)
        ) {
            showPopup(
                "Minimum tenure cannot exceed maximum tenure."
            );
            return;
        }

        if (
            !Number.isInteger(Number(formData.minTenure)) ||
            !Number.isInteger(Number(formData.maxTenure))
        ) {
            showPopup("Loan tenure must be a whole number of months.");
            return;
        }

        if (Number(formData.processingFee) < 0) {
            showPopup("Processing fee cannot be negative.");
            return;
        }

        try {
            const productData = {
                ...formData,
                minLoanAmount: Number(formData.minLoanAmount),
                maxLoanAmount: Number(formData.maxLoanAmount),
                interestRate: Number(formData.interestRate),
                minTenure: Number(formData.minTenure),
                maxTenure: Number(formData.maxTenure),
                processingFee: Number(formData.processingFee)
            };

            await updateLoanProduct(id, productData);

            showPopup(
                "Loan product updated successfully!",
                "success"
            );

            setTimeout(() => {
                navigate("/loan-products");
            }, 1200);

        } catch (err) {
            showPopup(
                err.response?.data?.message ||
                "Failed to update loan product."
            );
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (loadError) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error">{loadError}</Alert>
                <Button
                    sx={{ mt: 2 }}
                    onClick={() => navigate("/loan-products")}
                >
                    Back to Loan Products
                </Button>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                minHeight: "100vh",
                backgroundColor: "#f5f7fb",
                p: { xs: 2, md: 4 }
            }}
        >
            <Box sx={{ maxWidth: "1000px", mx: "auto" }}>
                <Typography
                    variant="h4"
                    fontWeight="700"
                    color="#172b4d"
                    mb={1}
                >
                    Edit Loan Product
                </Typography>

                <Typography color="text.secondary" mb={3}>
                    Update the loan product details and configuration.
                </Typography>

                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 2, md: 4 },
                        borderRadius: 3,
                        border: "1px solid #e5eaf2",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
                    }}
                >
                    <Box component="form" onSubmit={handleSubmit}>
                        <Typography variant="h6" fontWeight="600" mb={2}>
                            Basic Information
                        </Typography>

                        <Grid container spacing={3}>
                            {[
                                { name: "productName", label: "Product Name" },
                                { name: "productCode", label: "Product Code" }
                            ].map((field) => (
                                <Grid item xs={12} sm={6} key={field.name}>
                                    <TextField
                                        fullWidth
                                        required
                                        name={field.name}
                                        label={field.label}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                    />
                                </Grid>
                            ))}

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    minRows={2}
                                    maxRows={2}
                                    name="description"
                                    label="Product Description"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                            </Grid>
                        </Grid>

                        <Typography
                            variant="h6"
                            fontWeight="600"
                            mt={4}
                            mb={2}
                        >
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
                                        fullWidth
                                        required
                                        type="number"
                                        name={field.name}
                                        label={field.label}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                        inputProps={{
                                            min: 0,
                                            step: field.name.includes("Tenure")
                                                ? 1
                                                : "any"
                                        }}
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

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 2,
                                mt: 4
                            }}
                        >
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
                                    "&:hover": {
                                        backgroundColor: "#1d4ed8"
                                    }
                                }}
                            >
                                Update Loan Product
                            </Button>
                        </Box>
                    </Box>
                </Paper>
            </Box>

            <Snackbar
                open={popup.open}
                autoHideDuration={4000}
                onClose={() =>
                    setPopup((prev) => ({ ...prev, open: false }))
                }
                anchorOrigin={{
                    vertical: "top",
                    horizontal: "right"
                }}
            >
                <Alert
                    onClose={() =>
                        setPopup((prev) => ({ ...prev, open: false }))
                    }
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

export default EditLoanProduct;
