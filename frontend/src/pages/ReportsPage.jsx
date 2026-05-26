import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { reportAPI, inventoryAPI, shiftReportAPI, storeAPI } from '../lib/api';
import { useToast } from '../components/ui/use-toast';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Download, Loader2, FileText, PieChart, TrendingUp, Package } from 'lucide-react';

export default function ReportsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('zreport');

  const [startDate, setStartDate] = useState(new Date(new Date().setHours(0, 0, 0, 0)).toISOString().slice(0, 16));
  const [endDate, setEndDate] = useState(new Date(new Date().setHours(23, 59, 59, 999)).toISOString().slice(0, 16));

  const [reportData, setReportData] = useState(null);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    const fetchStore = async () => {
      try {
        let res;
        if (user?.role === 'ROLE_OWNER') {
          res = await storeAPI.getByAdmin();
        } else {
          res = await storeAPI.getByEmployee();
        }
        setStore(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchStore();
  }, [user]);

  const loadReport = async () => {
    if (!store?.id) return;
    setIsFetching(true);
    setReportData(null);
    try {
      if (activeTab === 'pmix') {
        const res = await reportAPI.getPMix(store.id, new Date(startDate).toISOString(), new Date(endDate).toISOString());
        setReportData(res.data);
      } else if (activeTab === 'sales') {
        const res = await reportAPI.getSalesSummary(store.id, new Date(startDate).toISOString(), new Date(endDate).toISOString());
        setReportData(res.data);
      } else if (activeTab === 'inventory') {
        const res = await inventoryAPI.getByStore(store.id);
        const data = res.data.map(inv => ({
          name: inv.product?.name,
          sku: inv.product?.sku,
          quantity: inv.quantity,
          value: inv.quantity * (inv.product?.sellingPrice || 0),
          threshold: inv.lowStockThreshold || 10
        }));
        setReportData(data);
      } else if (activeTab === 'zreport') {
        const res = await shiftReportAPI.getByStore(store.id);
        const filtered = res.data.filter(r => {
          const shiftDate = new Date(r.startTime);
          return shiftDate >= new Date(startDate) && shiftDate <= new Date(endDate);
        });
        setReportData(filtered);
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to load report', variant: 'destructive' });
    } finally {
      setIsFetching(false);
    }
  };

  const exportCSV = () => {
    if (!reportData) return;
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (activeTab === 'pmix') {
      csvContent += "Product Name,Quantity Sold,Revenue\n";
      reportData.forEach(row => {
        csvContent += `"${row.name}",${row.quantitySold},${row.revenue}\n`;
      });
    } else if (activeTab === 'sales') {
      csvContent += "Metric,Value\n";
      csvContent += `Total Orders,${reportData.totalOrders}\n`;
      csvContent += `Gross Sales,${reportData.grossSales}\n`;
      csvContent += `Net Sales,${reportData.netSales}\n`;
      csvContent += `Average Order Value,${reportData.averageOrderValue}\n`;
    } else if (activeTab === 'inventory') {
      csvContent += "Product Name,SKU,Quantity,Total Value,Threshold\n";
      reportData.forEach(row => {
        csvContent += `"${row.name}","${row.sku}",${row.quantity},${row.value},${row.threshold}\n`;
      });
    } else if (activeTab === 'zreport') {
      csvContent += "Shift ID,Cashier,Start Time,End Time,Total Sales,Status\n";
      reportData.forEach(row => {
        csvContent += `${row.id},"${row.cashier?.fullName || 'N/A'}",${row.startTime},${row.endTime || 'Active'},${row.totalSales},${row.status}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeTab}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  const tabs = [
    { id: 'zreport', name: 'Z-Report', icon: FileText, desc: "End-of-shift reports detailing cashier performance, total sales, and shift start/end times." },
    { id: 'pmix', name: 'PMix Report', icon: PieChart, desc: "See exactly which products are driving revenue, including quantity sold and total revenue per item." },
    { id: 'sales', name: 'Sales Summary', icon: TrendingUp, desc: "View high-level metrics including Gross Sales, Net Sales, Total Orders, and Average Order Value for any date range." },
    { id: 'inventory', name: 'Inventory Valuation', icon: Package, desc: "Get a snapshot of your current stock levels and their total potential retail value." },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground mt-1">Generate and export comprehensive store reports</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              onClick={() => { setActiveTab(tab.id); setReportData(null); }}
              className="rounded-full"
            >
              <Icon className="h-4 w-4 mr-2" />
              {tab.name}
            </Button>
          )
        })}
      </div>

      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-700 dark:text-emerald-300">
        {tabs.find(t => t.id === activeTab)?.desc}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <Label>Start Date & Time</Label>
              <Input type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>End Date & Time</Label>
              <Input type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button onClick={loadReport} disabled={isFetching} className="flex-1">
                {isFetching ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Generate Report
              </Button>
              <Button onClick={exportCSV} disabled={!reportData} variant="secondary">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {reportData && (
        <Card>
          <CardHeader>
            <CardTitle>{tabs.find(t => t.id === activeTab)?.name} Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              {activeTab === 'sales' ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-muted/50 rounded-xl border border-border">
                    <p className="text-sm text-muted-foreground">Total Orders</p>
                    <p className="text-2xl font-bold">{reportData.totalOrders}</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-xl border border-border">
                    <p className="text-sm text-muted-foreground">Gross Sales</p>
                    <p className="text-2xl font-bold">${reportData.grossSales.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-xl border border-border">
                    <p className="text-sm text-muted-foreground">Net Sales</p>
                    <p className="text-2xl font-bold">${reportData.netSales.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-xl border border-border">
                    <p className="text-sm text-muted-foreground">Avg Order Value</p>
                    <p className="text-2xl font-bold">${reportData.averageOrderValue.toFixed(2)}</p>
                  </div>
                </div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                    {activeTab === 'pmix' && (
                      <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Qty Sold</th><th className="px-4 py-3">Revenue</th></tr>
                    )}
                    {activeTab === 'inventory' && (
                      <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Quantity</th><th className="px-4 py-3">Threshold</th><th className="px-4 py-3">Value</th></tr>
                    )}
                    {activeTab === 'zreport' && (
                      <tr><th className="px-4 py-3">Shift ID</th><th className="px-4 py-3">Cashier</th><th className="px-4 py-3">Start Time</th><th className="px-4 py-3">End Time</th><th className="px-4 py-3">Total Sales</th><th className="px-4 py-3">Status</th></tr>
                    )}
                  </thead>
                  <tbody>
                    {activeTab === 'pmix' && reportData.map((row, i) => (
                      <tr key={i} className="border-b border-border"><td className="px-4 py-3">{row.name}</td><td className="px-4 py-3">{row.quantitySold}</td><td className="px-4 py-3">${row.revenue.toFixed(2)}</td></tr>
                    ))}
                    {activeTab === 'inventory' && reportData.map((row, i) => (
                      <tr key={i} className="border-b border-border"><td className="px-4 py-3">{row.name}</td><td className="px-4 py-3">{row.sku}</td><td className="px-4 py-3">{row.quantity}</td><td className="px-4 py-3">{row.threshold}</td><td className="px-4 py-3">${row.value.toFixed(2)}</td></tr>
                    ))}
                    {activeTab === 'zreport' && reportData.map((row, i) => (
                      <tr key={i} className="border-b border-border"><td className="px-4 py-3">{row.id}</td><td className="px-4 py-3">{row.cashier?.fullName}</td><td className="px-4 py-3">{new Date(row.startTime).toLocaleString()}</td><td className="px-4 py-3">{row.endTime ? new Date(row.endTime).toLocaleString() : 'Active'}</td><td className="px-4 py-3">${(row.totalSales || 0).toFixed(2)}</td><td className="px-4 py-3">{row.status}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
