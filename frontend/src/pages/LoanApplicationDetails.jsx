
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Paper,
    Typography
} from "@mui/material";

import { getLoanApplicationById } from "../services/loanApplicationService";

const LoanApplicationDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchApplication = async () => {
            try {
                const data = await getLoanApplicationById(id);
                setApplication(data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load application details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchApplication();
    }, [id]);

    const formatCurrency = (amount) => {
        return Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "APPROVED":
                return "success";
            case "REJECTED":
                return "error";
            case "UNDER_REVIEW":
                return "warning";
            default:
                return "info";
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error">{error}</Alert>
                <Button sx={{ mt: 2 }} onClick={() => navigate("/applications")}>
                    Back to Applications
                </Button>
            </Box>
        );
    }

    if (!application) return null;

    const details = [
        ["Application Number", application.applicationNumber],
        ["Customer Name", application.customerName],
        ["Loan Product", application.productName],
        ["Requested Amount", formatCurrency(application.requestedAmount)],
        ["Tenure", `${application.tenureMonths} months`],
        ["Application Date", application.applicationDate],
        ["Customer ID", application.customerId],
        ["Loan Product ID", application.loanProductId]
    ];

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, backgroundColor: "#f5f7fb", minHeight: "100vh" }}>

            <Box sx={{ maxWidth: 1050, mx: "auto" }}>

                <Box sx={{ mb: 3 }}>
                    <Button
                        onClick={() => navigate("/applications")}
                        sx={{ mb: 2, textTransform: "none" }}
                    >
                        ← Back to Applications
                    </Button>

                    <Typography variant="h4" fontWeight={700} color="#172b4d">
                        Application Details
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        View complete loan application information.
                    </Typography>
                </Box>

                <Paper elevation={0} sx={{ p: { xs: 2, md: 4 }, borderRadius: 3, border: "1px solid #e5eaf2" }}>

                    <Box sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 2,
                        mb: 3
                    }}>
                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                {application.applicationNumber}
                            </Typography>
                            <Typography color="text.secondary" variant="body2">
                                Loan application record
                            </Typography>
                        </Box>

                        <Chip
                            label={application.status?.replace("_", " ")}
                            color={getStatusColor(application.status)}
                            sx={{ fontWeight: 600 }}
                        />
                    </Box>

                    <Divider sx={{ mb: 3 }} />

                    <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                        Application Information
                    </Typography>

                    <Box sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr"
                        },
                        gap: 3
                    }}>
                        {details.map(([label, value]) => (
                            <Box key={label}>
                                <Typography variant="body2" color="text.secondary">
                                    {label}
                                </Typography>
                                <Typography fontWeight={600} sx={{ mt: 0.5 }}>
                                    {value ?? "Not available"}
                                </Typography>
                            </Box>
                        ))}
                    </Box>

                    <Divider sx={{ my: 3 }} />

                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                        Remarks
                    </Typography>

                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        Applicant Remarks: {application.remarks || "No remarks provided"}
                    </Typography>

                    <Typography color="text.secondary">
                        Decision Remarks: {application.decisionRemarks || "No decision recorded"}
                    </Typography>

                    <Divider sx={{ my: 3 }} />

                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Button
                            variant="contained"
                            onClick={() => navigate("/applications")}
                            sx={{ textTransform: "none" }}
                        >
                            Back to List
                        </Button>
                    </Box>

                </Paper>
            </Box>
        </Box>
    );
};

export default LoanApplicationDetails;
