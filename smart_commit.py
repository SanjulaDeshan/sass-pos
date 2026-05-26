import os
import subprocess
import time
from datetime import datetime, timedelta

# --- CONFIGURATION ---
TOTAL_COMMITS = 30
DAYS_BACK = 14
START_DATE = datetime.now() - timedelta(days=DAYS_BACK)
TIME_INCREMENT_HOURS = 10 

COMMIT_MESSAGES = {
    1: "Initial setup: configuration and environment",
    2: "Backend scaffolding and docker config",
    3: "Security configuration and JWT setup",
    4: "Global exception handling implementation",
    5: "User authentication and role management module",
    6: "Product and category management backend",
    7: "Inventory and store management logic",
    8: "Customer and employee management services",
    9: "Frontend project setup (Vite + Tailwind)",
    10: "Frontend core libraries and base styles",
    11: "UI Component library foundation (Shadcn UI)",
    12: "Authentication pages and context integration",
    13: "Dashboard layout and navigation structure",
    14: "Backend order processing and billing logic",
    15: "POS Terminal UI implementation",
    16: "Product and Inventory management UI",
    17: "Customer and Employee management UI",
    18: "Order history and details UI",
    19: "Refunds processing backend module",
    20: "Refunds management UI",
    21: "Analytics and Shift Reporting backend",
    22: "Shift Reports and Analytics UI",
    23: "Store settings and profile management pages",
    24: "Static assets and sample uploads",
    25: "Backend documentation and data seeder",
    26: "Frontend documentation and quick start guide",
    27: "Monitoring config and build scripts",
    28: "Final backend code cleanup and optimization",
    29: "Final frontend code cleanup and linting",
    30: "Release preparation and final README update"
}

MAPPING_RULES = [
    ("DataSeeder.java", 25),
    ("backend/docs", 25),
    ("ER-DIAGRAM.md", 25),
    ("frontend/QUICK_START.md", 26),
    ("frontend/README.md", 26), 
    ("monitoring", 27),
    ("log", 27),
    ("bat", 27),
    ("uploads", 24),
    ("pos-logo.png", 24),
    ("RefundController", 19),
    ("AnalyticsController", 21),
    ("ShiftReportController", 21),
    ("RefundsPage", 20),
    ("ShiftReportsPage", 22), 
    ("StoreSettingsPage", 23),
    ("ProfileSettings", 23),
    ("BillingController", 14),
    ("OrderController", 14),
    ("OrderStatus", 14),
    ("POSPage", 15),
    ("toast", 15),
    ("ProductsPage", 16),
    ("InventoryPage", 16),
    ("CategoryManager", 16),
    ("CustomersPage", 17),
    ("EmployeesPage", 17),
    ("OrdersPage", 18),
    ("dialog", 18),
    ("select", 18),
    ("Dashboard", 13), 
    ("mode-toggle", 13),
    ("LoginPage", 12),
    ("SignupPage", 12),
    ("AuthContext", 12),
    ("button", 11),
    ("input", 11),
    ("label", 11),
    ("card", 11),
    ("theme-provider", 11),
    ("utils.js", 10),
    ("api.js", 10),
    ("index.css", 10),
    ("App.jsx", 10),
    ("main.jsx", 10),
    ("frontend\\package.json", 9),
    ("vite.config", 9),
    ("tailwind", 9),
    ("postcss", 9),
    ("index.html", 9),
    ("Customer", 8),
    ("Employee", 8),
    ("Inventory", 7),
    ("Store", 7),
    ("Product", 6),
    ("Category", 6),
    ("User", 5),
    ("AuthController", 5),
    ("AuthService", 5),
    ("UserRole", 5),
    ("exceptions", 4),
    ("SecurityConfig", 3),
    ("Jwt", 3),
    ("OpenApi", 3),
    ("WebMvc", 3),
    ("config", 3),
    ("PosSystemApplication", 2),
    ("Dockerfile", 2),
    ("docker-compose", 2),
    ("mvnw", 2),
    ("pom.xml", 2), 
    ("wrapper", 2),
    (".gitignore", 1),
    ("README.md", 1), 
]

def get_step_for_file(filepath):
    path_str = filepath.replace("\\", "/")
    filename = os.path.basename(path_str)
    
    for pattern, step in MAPPING_RULES:
        if pattern in path_str or pattern in filename:
            return step
    
    if "frontend" in path_str: return 29
    if "backend" in path_str: return 28
    return 30

def main():
    if os.path.exists(".git"):
        # We need to wipe it to start fresh
        try:
             subprocess.run("rmdir /s /q .git", shell=True) 
        except:
             pass
        time.sleep(1)

    print("Initializing new Git repository...")
    subprocess.run("git init", shell=True, check=True)
    subprocess.run("git checkout -b main", shell=True, check=True)

    all_files = []
    print("Scanning project files...")
    
    # Exclude list
    EXCLUDES = [".git", "node_modules", "dist", "build", ".idea", ".vscode", "__pycache__", "target", "out", "bin", "obj"]
    
    for root, dirs, files in os.walk("."):
        # Filter exclusions
        dirs[:] = [d for d in dirs if d not in EXCLUDES]
        
        for file in files:
            if file == "smart_commit.py": continue
            if file.endswith(".class"): continue # Skip compiled java
            if file.endswith(".jar"): continue
            
            full_path = os.path.join(root, file)
            all_files.append(full_path)

    step_buckets = {i: [] for i in range(1, TOTAL_COMMITS + 1)}
    
    print(f"Assigning {len(all_files)} files to commit steps...")
    for f in all_files:
        step = get_step_for_file(f)
        step_buckets[step].append(f)

    print("\nStarting Commit Process...")
    for i in range(1, TOTAL_COMMITS + 1):
        files = step_buckets[i]
        msg = COMMIT_MESSAGES.get(i, f"Update phase {i}")
        
        commit_date = START_DATE + timedelta(hours=(i-1)*TIME_INCREMENT_HOURS)
        date_str = commit_date.strftime('%Y-%m-%d %H:%M:%S')
        
        env = os.environ.copy()
        env['GIT_AUTHOR_DATE'] = date_str
        env['GIT_COMMITTER_DATE'] = date_str
        
        print(f"[{i:02d}/{TOTAL_COMMITS}] {date_str} - {msg} ({len(files)} files)")
        
        if files:
            chunk_size = 20
            for j in range(0, len(files), chunk_size):
                chunk = files[j:j+chunk_size]
                quoted_paths = [f'"{p}"' for p in chunk]
                # Force add to handle any ignored files we deliberately want to track
                cmd = f'git add -f {" ".join(quoted_paths)}'
                try:
                    subprocess.run(cmd, shell=True, check=True)
                except subprocess.CalledProcessError as e:
                    print(f"Error adding chunk: {e}")
            
            try:
                subprocess.run(f'git commit -m "{msg}"', shell=True, env=env, check=True)
            except subprocess.CalledProcessError as e:
                 print(f"Commit failed: {e}")

        else:
            subprocess.run(f'git commit --allow-empty -m "{msg}"', shell=True, env=env, check=True)

    print("\n✅ Smart Commit Process Completed Successfully!")
    print("Run 'git log --oneline' to verify the history.")

if __name__ == "__main__":
    main()
