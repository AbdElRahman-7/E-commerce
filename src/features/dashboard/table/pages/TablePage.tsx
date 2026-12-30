import { Stack } from "@mui/material";
import OrderPage from "@/features/dashboard/orders/pages/OrderPage";
import DealsTable from "@/shared/components/table/deals-table";

const TablePage = () => {
  return (
    <Stack spacing={3}>
      <div>
        <OrderPage />
      </div>
      <DealsTable />
    </Stack>
  );
};

export default TablePage;
