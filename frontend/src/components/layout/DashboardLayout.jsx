import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { storeAPI, inventoryAPI } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Receipt,
  Users,
  UserCog,
  Boxes,
  FileText,
  RotateCcw,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  BarChart4,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { ModeToggle } from '../mode-toggle';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'POS Terminal', href: '/pos', icon: ShoppingCart },
  { name: 'Products', href: '/products', icon: Package },
  { name: 'Orders', href: '/orders', icon: Receipt },
  { name: 'Customers', href: '/customers', icon: Users },
  { name: 'Employees', href: '/employees', icon: UserCog },
  { name: 'Inventory', href: '/inventory', icon: Boxes },
  { name: 'Shift Reports', href: '/shift-reports', icon: FileText },
  { name: 'Reports', href: '/reports', icon: BarChart4 },
  { name: 'Refunds', href: '/refunds', icon: RotateCcw },
  { name: 'Store Settings', href: '/store-settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const fetchLowStock = async () => {
      try {
        let res;
        if (user?.role === 'ROLE_OWNER') {
          res = await storeAPI.getByAdmin();
        } else {
          res = await storeAPI.getByEmployee();
        }
        if (res.data?.id) {
          const invRes = await inventoryAPI.getLowStock(res.data.id);
          setLowStockItems(invRes.data || []);
        }
      } catch (e) {
        console.error('Error fetching low stock:', e);
      }
    };
    
    if (user) {
      fetchLowStock();
      const interval = setInterval(fetchLowStock, 60000); // Poll every minute
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-4 left-4 bottom-4 z-50 w-64 transform transition-all duration-300 ease-in-out lg:translate-x-0 rounded-3xl",
          "bg-card/40 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-[120%]"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Brand */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/30 overflow-hidden">
                <img src="/pos-logo.png" alt="Logo" className="h-full w-full object-cover" />
              </div>
              <div>
                <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">
                  SaaS POS
                </h1>
                <p className="text-[10px] text-muted-foreground font-semibold tracking-widest uppercase">Smart Retail</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-muted-foreground hover:text-foreground hover:bg-accent"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    navigate(item.href);
                    setSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-300 group relative overflow-hidden",
                    isActive
                      ? "text-white bg-primary/90 shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  )}
                >
                  {isActive && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] animate-[shimmer_2s_infinite]" />}
                  <Icon className={cn(
                    "h-5 w-5 transition-transform duration-300 relative z-10",
                    isActive ? "text-white scale-110" : "group-hover:scale-110 group-hover:text-primary"
                  )} />
                  <span>{item.name}</span>
                  {isActive && (
                    <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-white/5">
            <div className="mb-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-all duration-300 group"
              onClick={() => navigate('/profile-settings')}>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-xs font-bold text-white overflow-hidden shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt={user.fullName} className="h-full w-full object-cover" />
                  ) : (
                    user?.fullName?.charAt(0)?.toUpperCase() || 'U'
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{user?.fullName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.role?.replace('ROLE_', '')}</p>
                </div>
                <Settings className="ml-auto h-4 w-4 text-muted-foreground" />
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-3" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-72 transition-all duration-300 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-4 mx-4 lg:mx-8 z-30 bg-background/50 backdrop-blur-xl border border-white/10 rounded-2xl shadow-lg mt-4 animate-slide-up">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-muted-foreground hover:text-foreground hover:bg-accent rounded-xl"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div className="hidden sm:block">
                <h2 className="text-lg font-semibold text-foreground">
                  {navigation.find(n => n.href === location.pathname)?.name || 'Dashboard'}
                </h2>
              </div>
            </div>
              <div className="flex items-center gap-3">
              <div className="relative" ref={notifRef}>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative rounded-xl text-muted-foreground hover:text-foreground"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <Bell className="h-5 w-5" />
                  {lowStockItems.length > 0 && (
                    <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-destructive border-2 border-background"></span>
                  )}
                </Button>
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50 animate-in slide-in-from-top-2">
                    <div className="p-3 border-b border-border bg-muted/50">
                      <h3 className="font-semibold text-sm">Notifications</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {lowStockItems.length > 0 ? (
                        lowStockItems.map(item => (
                          <div key={item.id} className="p-3 border-b border-border hover:bg-muted/30 transition-colors flex items-start gap-3 cursor-pointer" onClick={() => { navigate('/inventory'); setShowNotifications(false); }}>
                            <div className="h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                              <Package className="h-4 w-4 text-destructive" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{item.product?.name}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Low stock alert: {item.quantity} units remaining (Threshold: {item.lowStockThreshold || 10})
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-sm text-muted-foreground">
                          No new notifications
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <ModeToggle />
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-accent/50 border border-border">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-muted-foreground">{user?.fullName}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
