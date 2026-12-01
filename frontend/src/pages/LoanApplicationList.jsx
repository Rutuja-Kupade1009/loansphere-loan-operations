
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Add } from "@mui/icons-material";
import { Visibility } from "@mui/icons-material";
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    CircularProgress,
    TextField,
    Button,
    InputAdornment,
    MenuItem,
    Snackbar,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Chip
} from "@mui/material";

import {
    getAllLoanApplications,
    searchLoanApplications,
    getLoanApplicationsByStatus,
    startApplicationReview,
    approveLoanApplication,
    rejectLoanApplication
} from "../services/loanApplicationService";

function LoanApplicationList() {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const [totalElements, setTotalElements] = useState(0);

    const [searchKeyword, setSearchKeyword] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [sortBy, setSortBy] = useState("id");
    const [direction, setDirection] = useState("desc");

    const [decisionDialog, setDecisionDialog] = useState({
        open: false,
        applicationId: null,
        action: ""
    });

    const [decisionRemarks, setDecisionRemarks] = useState("");

    const [popup, setPopup] = useState({
        open: false,
        message: "",
        severity: "success"
    });

    const showPopup = (message, severity = "success") => {
        setPopup({
            open: true,
            message,
            severity
        });
    };

    // Fetch applications
    const fetchApplications = async () => {
        try {
            setLoading(true);
            setError("");

            let data;

            if (statusFilter !== "all") {

                if (searchKeyword.trim()) {
                    // Search first, then filter locally by status
                    const searchData = await searchLoanApplications(
                        searchKeyword.trim(),
                        currentPage,
                        pageSize
                    );

                    const matchingApplications = (
                        searchData.content || []
                    ).filter(
                        (application) =>
                            application.status === statusFilter
                    );

                    setApplications(matchingApplications);
                    setTotalElements(matchingApplications.length);
                    return;
                }

                data = await getLoanApplicationsByStatus(
                    statusFilter,
                    currentPage,
                    pageSize,
                    sortBy,
                    direction
                );

            } else if (searchKeyword.trim()) {

                data = await searchLoanApplications(
                    searchKeyword.trim(),
                    currentPage,
                    pageSize
                );

            } else {

                data = await getAllLoanApplications(
                    currentPage,
                    pageSize,
                    sortBy,
                    direction
                );
            }

            setApplications(data.content || []);
            setTotalElements(data.totalElements || 0);

        } catch (err) {
            setError("Failed to load loan applications.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, [
        currentPage,
        pageSize,
        statusFilter,
        sortBy,
        direction
    ]);

    // Search
    const handleSearch = () => {
        setCurrentPage(0);
        fetchApplications();
    };

    // Clear filters
    const handleClear = () => {
        setSearchKeyword("");
        setStatusFilter("all");
        setSortBy("id");
        setDirection("desc");
        setCurrentPage(0);
    };

    // Start review
    const handleStartReview = async (id) => {
        try {
            await startApplicationReview(id);

            showPopup("Application moved to review successfully!");

            fetchApplications();

        } catch (err) {
            showPopup(
                err.response?.data?.message ||
                "Failed to start application review.",
                "error"
            );
        }
    };

    // Open decision dialog
    const openDecisionDialog = (id, action) => {
        setDecisionDialog({
            open: true,
            applicationId: id,
            action
        });

        setDecisionRemarks("");
    };

    // Close decision dialog
    const closeDecisionDialog = () => {
        setDecisionDialog({
            open: false,
            applicationId: null,
            action: ""
        });

        setDecisionRemarks("");
    };

    // Approve or reject application
    const handleDecision = async () => {

        if (
            decisionDialog.action === "reject" &&
            !decisionRemarks.trim()
        ) {
            showPopup(
                "Please enter a rejection reason.",
                "error"
            );
            return;
        }

        try {
            if (decisionDialog.action === "approve") {

                await approveLoanApplication(
                    decisionDialog.applicationId,
                    decisionRemarks.trim()
                );

                showPopup("Loan application approved successfully!");

            } else {

                await rejectLoanApplication(
                    decisionDialog.applicationId,
                    decisionRemarks.trim()
                );

                showPopup("Loan application rejected successfully!");
            }

            closeDecisionDialog();
            fetchApplications();

        } catch (err) {
            showPopup(
                err.response?.data?.message ||
                "Failed to update application status.",
                "error"
            );
        }
    };

    // Status chip
    const getStatusChip = (status) => {

        const statusColors = {
            PENDING: "warning",
            UNDER_REVIEW: "info",
            APPROVED: "success",
            REJECTED: "error"
        };

        return (
            <Chip
                label={status?.replace("_", " ")}
                color={statusColors[status] || "default"}
                size="small"
                sx={{ fontWeight: 600 }}
            />
        );
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                backgroundColor: "#f5f7fb",
                p: { xs: 2, md: 4 }
            }}
        >

            {/* Page Header */}
            <Box
                sx={{
                    mb: 3,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 2
                }}
            >
                <Box>
                    <Typography
                        variant="h4"
                        fontWeight="700"
                        color="#172b4d"
                        mb={1}
                    >
                        Loan Applications
                    </Typography>

                    <Typography color="text.secondary">
                        Manage, review and track customer loan applications.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => navigate("/applications/add")}
                    sx={{
                        backgroundColor: "#2563eb",
                        borderRadius: 2,
                        px: 2.5,
                        py: 1.2,
                        textTransform: "none",
                        fontWeight: 600,
                        "&:hover": {
                            backgroundColor: "#1d4ed8"
                        }
                    }}
                >
                    Add Application
                </Button>
            </Box>

            {/* Applications Table */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid #e5eaf2",
                    borderRadius: 3,
                    overflow: "hidden",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
                }}
            >

                {/* Search and Filters */}
                <Box
                    sx={{
                        p: 2.5,
                        display: "flex",
                        gap: 2,
                        flexWrap: "wrap",
                        borderBottom: "1px solid #e5eaf2"
                    }}
                >
                    <TextField
                        size="small"
                        placeholder="Search application or customer..."
                        value={searchKeyword}
                        onChange={(e) =>
                            setSearchKeyword(e.target.value)
                        }
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleSearch();
                            }
                        }}
                        sx={{
                            width: { xs: "100%", sm: 320 },
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                backgroundColor: "#fff"
                            }
                        }}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Button
                                        onClick={handleSearch}
                                        sx={{ textTransform: "none" }}
                                    >
                                        Search
                                    </Button>
                                </InputAdornment>
                            )
                        }}
                    />

                    <TextField
                        select
                        size="small"
                        label="Filter by Status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(0);
                        }}
                        sx={{ minWidth: 160 }}
                    >
                        <MenuItem value="all">All Applications</MenuItem>
                        <MenuItem value="PENDING">Pending</MenuItem>
                        <MenuItem value="UNDER_REVIEW">Under Review</MenuItem>
                        <MenuItem value="APPROVED">Approved</MenuItem>
                        <MenuItem value="REJECTED">Rejected</MenuItem>
                    </TextField>

                    <TextField
                        select
                        size="small"
                        label="Sort By"
                        value={sortBy}
                        onChange={(e) => {
                            setSortBy(e.target.value);
                            setCurrentPage(0);
                        }}
                        sx={{ minWidth: 150 }}
                    >
                        <MenuItem value="id">Default</MenuItem>
                        <MenuItem value="applicationNumber">
                            Application Number
                        </MenuItem>
                        <MenuItem value="applicationDate">
                            Application Date
                        </MenuItem>
                        <MenuItem value="requestedAmount">
                            Requested Amount
                        </MenuItem>
                        <MenuItem value="status">Status</MenuItem>
                    </TextField>

                    <TextField
                        select
                        size="small"
                        label="Direction"
                        value={direction}
                        onChange={(e) => {
                            setDirection(e.target.value);
                            setCurrentPage(0);
                        }}
                        sx={{ minWidth: 130 }}
                    >
                        <MenuItem value="asc">Ascending</MenuItem>
                        <MenuItem value="desc">Descending</MenuItem>
                    </TextField>

                    <Button
                        variant="outlined"
                        onClick={handleClear}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none"
                        }}
                    >
                        Clear
                    </Button>
                </Box>

                {/* Loading, Error and Table */}
                {loading ? (

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            p: 6
                        }}
                    >
                        <CircularProgress />
                    </Box>

                ) : error ? (

                    <Box sx={{ p: 3 }}>
                        <Alert
                            severity="error"
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={fetchApplications}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            {error}
                        </Alert>
                    </Box>

                ) : (

                    <>
                        <TableContainer sx={{ overflowX: "auto" }}>
                            <Table sx={{ minWidth: 1100 }}>

                                <TableHead>
                                    <TableRow
                                        sx={{ backgroundColor: "#f8fafc" }}
                                    >
                                        {[
                                            "Application No.",
                                            "Customer",
                                            "Loan Product",
                                            "Amount",
                                            "Tenure",
                                            "Application Date",
                                            "Status",
                                            "Actions"
                                        ].map((heading) => (
                                            <TableCell
                                                key={heading}
                                                sx={{
                                                    fontWeight: 700,
                                                    color: "#475569",
                                                    fontSize: "0.85rem",
                                                    py: 2,
                                                    whiteSpace: "nowrap"
                                                }}
                                            >
                                                {heading}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {applications.length === 0 ? (

                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                align="center"
                                                sx={{
                                                    py: 6,
                                                    color: "#64748b"
                                                }}
                                            >
                                                No loan applications found.
                                            </TableCell>
                                        </TableRow>

                                    ) : (

                                        applications.map((application) => (

                                            <TableRow
                                                key={application.id}
                                                hover
                                                sx={{
                                                    "& td": {
                                                        borderBottom: "1px solid #edf0f5"
                                                    }
                                                }}
                                            >

                                                <TableCell>
                                                    <Typography
                                                        fontWeight={600}
                                                        color="#2563eb"
                                                    >
                                                        {application.applicationNumber}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    {application.customerName}
                                                </TableCell>

                                                <TableCell>
                                                    {application.loanProductName}
                                                </TableCell>

                                                <TableCell>
                                                    ₹{Number(
                                                        application.requestedAmount
                                                    ).toLocaleString("en-IN")}
                                                </TableCell>

                                                <TableCell>
                                                    {application.tenureMonths} months
                                                </TableCell>

                                                <TableCell>
                                                    {application.applicationDate}
                                                </TableCell>

                                                <TableCell>
                                                    {getStatusChip(application.status)}
                                                </TableCell>

                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            gap: 1,
                                                            flexWrap: "wrap",
                                                            alignItems: "center"
                                                        }}
                                                    >
                                                        {/* Pending: Start Review + View */}
                                                        {application.status === "PENDING" && (
                                                            <Button
                                                                size="small"
                                                                variant="contained"
                                                                onClick={() => handleStartReview(application.id)}
                                                                sx={{
                                                                    textTransform: "none",
                                                                    backgroundColor: "#2563eb",
                                                                    whiteSpace: "nowrap"
                                                                }}
                                                            >
                                                                Start Review
                                                            </Button>
                                                        )}

                                                        {/* Under Review: Approve + Reject */}
                                                        {application.status === "UNDER_REVIEW" && (
                                                            <>
                                                                <Button
                                                                    size="small"
                                                                    color="success"
                                                                    variant="contained"
                                                                    onClick={() =>
                                                                        openDecisionDialog(application.id, "approve")
                                                                    }
                                                                    sx={{ textTransform: "none" }}
                                                                >
                                                                    Approve
                                                                </Button>

                                                                <Button
                                                                    size="small"
                                                                    color="error"
                                                                    variant="outlined"
                                                                    onClick={() =>
                                                                        openDecisionDialog(application.id, "reject")
                                                                    }
                                                                    sx={{ textTransform: "none" }}
                                                                >
                                                                    Reject
                                                                </Button>
                                                            </>
                                                        )}

                                                        {/* Every status: View */}
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            startIcon={<Visibility />}
                                                            onClick={() =>
                                                                navigate(`/applications/${application.id}`)
                                                            }
                                                            sx={{ textTransform: "none" }}
                                                        >
                                                            View
                                                        </Button>
                                                    </Box>
                                                </TableCell>


                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        {/* Pagination */}
                        <TablePagination
                            component="div"
                            count={totalElements}
                            page={currentPage}
                            onPageChange={(event, newPage) =>
                                setCurrentPage(newPage)
                            }
                            rowsPerPage={pageSize}
                            onRowsPerPageChange={(event) => {
                                setPageSize(
                                    parseInt(event.target.value, 10)
                                );
                                setCurrentPage(0);
                            }}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                        />
                    </>
                )}
            </Paper>

            {/* Approve / Reject Dialog */}
            <Dialog
                open={decisionDialog.open}
                onClose={closeDecisionDialog}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    {decisionDialog.action === "approve"
                        ? "Approve Loan Application"
                        : "Reject Loan Application"}
                </DialogTitle>

                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        {decisionDialog.action === "approve"
                            ? "Enter remarks for approving this application."
                            : "Please provide a reason for rejecting this application."}
                    </DialogContentText>

                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        maxRows={4}
                        label={
                            decisionDialog.action === "approve"
                                ? "Approval Remarks"
                                : "Rejection Reason"
                        }
                        value={decisionRemarks}
                        onChange={(e) =>
                            setDecisionRemarks(e.target.value)
                        }
                        required={decisionDialog.action === "reject"}
                    />
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={closeDecisionDialog}
                        color="inherit"
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleDecision}
                        variant="contained"
                        color={
                            decisionDialog.action === "approve"
                                ? "success"
                                : "error"
                        }
                    >
                        {decisionDialog.action === "approve"
                            ? "Confirm Approval"
                            : "Confirm Rejection"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notifications */}
            <Snackbar
                open={popup.open}
                autoHideDuration={4000}
                onClose={() =>
                    setPopup((prev) => ({
                        ...prev,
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
                        setPopup((prev) => ({
                            ...prev,
                            open: false
                        }))
                    }
                    sx={{ width: "100%" }}
                >
                    {popup.message}
                </Alert>
            </Snackbar>

        </Box>
    );
}

export default LoanApplicationList;
