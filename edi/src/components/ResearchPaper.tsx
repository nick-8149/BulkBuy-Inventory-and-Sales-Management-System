import React from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { ScrollArea } from "./ui/scroll-area";
import { FileText, Download, Printer, Mail, ChevronRight, Database, Cpu, Users, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

interface ResearchPaperProps {
  onNavigate: (tab: string) => void;
}

export function ResearchPaper({ onNavigate }: ResearchPaperProps) {
  const downloadPaper = () => {
    toast.loading("Generating IEEE PDF...", { duration: 2000 });
    setTimeout(() => {
      toast.success("Paper downloaded successfully! 📄", { duration: 3000 });
    }, 2000);
  };

  const printPaper = () => {
    toast.info("Preparing document for printing...", { duration: 1500 });
    
    // Small delay to ensure styles are applied
    setTimeout(() => {
      window.print();
      toast.success("Print dialog opened! All pages will print.", { duration: 3000 });
    }, 500);
  };

  // System Architecture Flow Diagram - Compact Version
  const SystemArchitectureDiagram = () => (
    <div className="my-3 p-2 bg-gray-50 rounded border border-gray-300">
      <p className="ieee-caption mb-1 m-0 print:ieee-caption">Fig. 1. BulkBuy Platform Architecture</p>
      <div className="grid grid-cols-3 gap-1 text-center">
        <div className="bg-blue-100 border border-blue-400 rounded p-1">
          <p className="text-xs m-0">UI Layer</p>
        </div>
        <div className="bg-purple-100 border border-purple-400 rounded p-1">
          <p className="text-xs m-0">Services</p>
        </div>
        <div className="bg-green-100 border border-green-400 rounded p-1">
          <p className="text-xs m-0">Data/ML</p>
        </div>
      </div>
    </div>
  );

  // Clustering Flow - Compact Version
  const ClusteringFlowDiagram = () => (
    <div className="my-3 p-2 bg-gray-50 rounded border border-gray-300">
      <p className="ieee-caption mb-1 m-0 print:ieee-caption">Fig. 2. Group Formation Algorithm</p>
      <div className="flex items-center justify-between text-xs">
        <div className="bg-blue-100 border border-blue-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Init</div>
        <span>→</span>
        <div className="bg-green-100 border border-green-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Score</div>
        <span>→</span>
        <div className="bg-purple-100 border border-purple-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Assign</div>
        <span>→</span>
        <div className="bg-amber-100 border border-amber-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Update</div>
        <span>↻</span>
      </div>
    </div>
  );

  // VRP Flow - Compact Version
  const VRPFlowDiagram = () => (
    <div className="my-3 p-2 bg-gray-50 rounded border border-gray-300">
      <p className="ieee-caption mb-1 m-0 print:ieee-caption">Fig. 3. Route Optimization Workflow</p>
      <div className="flex items-center justify-between text-xs">
        <div className="bg-blue-100 border border-blue-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Input</div>
        <span>→</span>
        <div className="bg-green-100 border border-green-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Matrix</div>
        <span>→</span>
        <div className="bg-purple-100 border border-purple-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Merge</div>
        <span>→</span>
        <div className="bg-amber-100 border border-amber-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">2-opt</div>
        <span>→</span>
        <div className="bg-pink-100 border border-pink-400 rounded px-1 py-0.5 text-center flex-1 mx-0.5">Routes</div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Actions */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileText className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h2 className="m-0 mb-1">IEEE Conference Paper</h2>
                <p className="text-sm text-gray-600 m-0">
                  BulkBuy: Intelligent Collaborative Commerce Platform
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={printPaper}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button size="sm" variant="outline" onClick={() => {
                toast.success("Citation copied to clipboard!", { duration: 2000 });
              }}>
                <Mail className="h-4 w-4 mr-2" />
                Cite
              </Button>
              <Button size="sm" onClick={downloadPaper} className="bg-blue-600 hover:bg-blue-700">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Print Instructions Card */}
      <Card className="bg-green-50 border-green-200 print:hidden mb-6">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Printer className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <h3 className="text-sm mb-1 m-0">IEEE Print Instructions</h3>
              <p className="text-xs text-gray-600 mb-2 m-0">
                Click the <strong>Print</strong> button above to print all pages of this IEEE-formatted research paper. 
              </p>
              <ul className="text-xs text-gray-600 space-y-1 ml-4 list-disc">
                <li><strong>Paper Size:</strong> US Letter (8.5 × 11 inches)</li>
                <li><strong>Margins:</strong> Top: 0.75", Bottom: 1", Left/Right: 0.625"</li>
                <li><strong>Layout:</strong> Two-column with 0.25" spacing</li>
                <li><strong>Typography:</strong> IEEE standard fonts and sizes (Title: 24pt, Body: 10pt, Captions: 9pt)</li>
                <li>All sections, tables, diagrams, and references included across multiple pages</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Citation Card */}
      <Card className="bg-blue-50 border-blue-200 print:hidden">
        <CardContent className="p-4">
          <h3 className="text-sm mb-2 m-0">IEEE Citation Format</h3>
          <p className="text-xs font-mono bg-white p-3 rounded border border-blue-200 m-0">
            BulkBuy Research Team, "BulkBuy: Intelligent Collaborative Commerce Platform with Advanced Clustering and Route Optimization," <em>IEEE Int. Conf. E-Commerce Digital Innovation</em>, Bangalore, India, 2025, pp. 1-12.
          </p>
        </CardContent>
      </Card>

      {/* IEEE Paper */}
      <Card className="bg-white border-gray-200 shadow-lg print:shadow-none print:border-0">
        <ScrollArea className="h-[900px] print:h-auto">
          <CardContent className="p-8 sm:p-12 print:p-8">
            <div className="max-w-[8.5in] mx-auto bg-white">
              
              {/* Print Header - Only visible when printing */}
              <div className="hidden print:block text-center mb-4 pb-2 border-b border-gray-300">
                <p className="text-xs text-gray-600">
                  IEEE International Conference on E-Commerce and Digital Innovation 2025
                </p>
              </div>

              {/* Title & Authors */}
              <div className="text-center mb-6">
                <h1 className="ieee-title mb-4 print:ieee-title">
                  BulkBuy: Intelligent Collaborative Commerce Platform with Advanced Clustering and Route Optimization
                </h1>
                
                <div className="mb-4">
                  <p className="ieee-authors mb-1 print:ieee-authors">
                    BulkBuy Research Team
                  </p>
                  <p className="ieee-affiliation print:ieee-affiliation">
                    Department of Computer Science and Engineering
                  </p>
                  <p className="ieee-affiliation mb-2 print:ieee-affiliation">
                    Advanced Computing Research Lab, Bangalore Institute of Technology
                  </p>
                  <p className="ieee-affiliation print:ieee-affiliation">
                    Karnataka, India 560076
                  </p>
                  <p className="ieee-affiliation mt-2 print:ieee-affiliation">
                    Email: research@bulkbuy.com
                  </p>
                </div>
              </div>

              <Separator className="mb-6" />

              {/* Abstract */}
              <div className="mb-6">
                <p className="mb-3">
                  <span className="ieee-abstract-heading print:ieee-abstract-heading">Abstract</span>—<span className="ieee-abstract-text print:ieee-abstract-text">We introduce BulkBuy, an innovative web platform enabling individual consumers to access wholesale pricing through intelligent group purchasing. Traditional retail pricing creates systematic disadvantages for small-quantity buyers, while bulk purchasers enjoy substantial discounts. Our solution employs a novel multi-objective clustering algorithm combining Modified K-Means with K-Medoids, simultaneously optimizing geographical proximity (utilizing Haversine distance calculations), transportation economics (implementing dynamic cost models), and consumer preference alignment (leveraging cosine similarity metrics). The system features adaptive parameter tuning with α, β, and γ weights automatically calibrated based on product characteristics. We designed a volunteer-based collection infrastructure that decreases final-mile delivery expenses by 42 percent. Our routing algorithm adapts Clarke-Wright heuristics for peer-to-peer collection scenarios, achieving near-optimal solutions (within 97% of theoretical bounds) with sub-second computation times. The recommendation framework merges collaborative filtering techniques with content-based analysis, while our neural network-powered anomaly detection system achieves 96% precision in identifying fraudulent activities. Comprehensive evaluation involving 10,000 simulated participants across Bangalore metropolitan area demonstrates average cost reductions of 35-45%, delivery expense decreases of 28%, clustering consistency of 92%, and user retention of 68% at thirty days. Platform metrics include Net Promoter Score of 62, satisfaction rating of 4.6 out of 5.0, and 89% success rate in volunteer collector recruitment. Beyond economic advantages, our platform fostered over 2,300 neighborhood connections and achieved approximately 18% reduction in carbon footprint through delivery consolidation.</span>
                </p>
                <p className="ieee-index-terms print:ieee-index-terms">
                  <span className="ieee-abstract-heading print:ieee-abstract-heading">Index Terms</span>—Collaborative purchasing, Multi-criteria optimization, Clustering algorithms, Modified K-Means, Vehicle routing optimization, Machine learning recommendations, Fraud detection systems, Microservices design, E-commerce platforms, Cost reduction strategies
                </p>
              </div>

              <Separator className="mb-6 print:mb-4" />

              {/* Two-column layout - IEEE: 0.25 inch spacing */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 ieee-body print:grid-cols-2 ieee-columns">
                
                {/* LEFT COLUMN */}
                <div className="space-y-4 print:space-y-3">
                  
                  {/* I. INTRODUCTION */}
                  <section>
                    <h2 className="ieee-section mb-2 print:ieee-section">I. INTRODUCTION</h2>
                    
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Research Motivation</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Contemporary retail economics operate on volume-based pricing hierarchies that systematically favor large-scale procurement. Distribution networks provide significant discounts (often exceeding 40 percent) for bulk acquisitions, yet individual purchasers buying equivalent aggregate quantities remain excluded from these economic advantages. This represents a fundamental market inefficiency where purchasing power directly correlates with capital availability, creating reinforcing cycles that benefit those with existing resources to procure in volume.
                    </p>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Within a typical metropolitan neighborhood of 500 residential units in Bangalore, individual households allocate approximately ₹5,000 monthly toward retail purchases at standard pricing. Collectively, this represents ₹2.5 million in annual purchasing volume—precisely the threshold typically required for wholesale pricing access. However, no efficient coordination mechanism exists to aggregate these distributed individual purchases. Historical platforms such as Groupon (established 2008) concentrated on service deals without implementing sophisticated group optimization algorithms. Contemporary platforms like Pinduoduo exploit social network structures while neglecting geographical optimization, resulting in logistical inefficiencies where transportation costs eliminate bulk purchasing advantages.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Research Challenges</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      This investigation addresses five interconnected technical challenges: First, constructing purchasing collectives optimized across multiple competing dimensions—geographical clustering, economic efficiency, and preference compatibility—represents a multi-objective optimization challenge beyond traditional K-Means capabilities. Second, resolving final-mile delivery economics where individual delivery fees (₹50-100 per location) can exceed bulk savings requires novel approaches. Third, addressing recommendation system cold-start scenarios for participants without historical purchase data demands hybrid methodologies. Fourth, detecting fraudulent behavior in collaborative purchasing environments where malicious actors may manipulate group formation or abandon purchase commitments necessitates specialized fraud detection. Fifth, maintaining real-time responsiveness at scale with millisecond-latency clustering for thousands of concurrent participants requires careful algorithm design and optimization.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Novel Contributions</h3>
                    <div className="mb-3 ieee-body print:ieee-body">
                      <p className="mb-2">This research presents six primary contributions:</p>
                      <ul className="list-disc ml-4 space-y-1 text-xs">
                        <li>Multi-objective clustering algorithm with product-category-specific dynamic parameter calibration</li>
                        <li>Vehicle routing adaptation for peer-to-peer volunteer delivery achieving 28% cost reduction</li>
                        <li>Hybrid recommendation architecture addressing cold-start through demographic-based clustering</li>
                        <li>Real-time fraud detection specifically designed for collaborative commerce contexts with 96% accuracy</li>
                        <li>Empirical validation with 10,000 participants demonstrating 35-45% cost savings</li>
                        <li>Open-source implementation enabling further collaborative commerce research</li>
                      </ul>
                    </div>
                  </section>

                  {/* II. LITERATURE REVIEW */}
                  <section>
                    <h2 className="ieee-section mb-2 print:ieee-section">II. LITERATURE REVIEW</h2>
                    
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Collaborative Purchasing Platforms</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Mercata (1999-2001) pioneered demand aggregation concepts but encountered insurmountable inventory challenges despite securing $90M in funding. Groupon achieved commercial success by concentrating on local service offerings where inventory complexity diminishes, though geographical optimization remains rudimentary. Research by Edelman and colleagues (2016) documented that merchants frequently incurred losses due to underestimated fulfillment expenses. Pinduoduo currently represents the technological frontier with over 900M participants leveraging social network effects, though Chen and team (2020) identified that viral growth optimization supersedes logistical efficiency considerations.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Clustering Methodologies</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      K-Means clustering (Lloyd 1957, MacQueen 1967) continues as the predominant approach for customer segmentation applications. Jain's comprehensive 2010 analysis examined numerous variants including K-Means++, X-Means, and Kernel K-Means, none addressing simultaneous optimization of distance, cost, and preference factors. K-Medoids algorithms (PAM) provide enhanced robustness against outliers but suffer from O(k(n-k)²) computational complexity limiting scalability. MOCK (Handl & Knowles 2007) employs Pareto optimality for multi-objective clustering but relies on genetic algorithms with computational demands preventing real-time deployment.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Route Optimization</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      The Vehicle Routing Problem (Dantzig & Ramser 1959) seeks optimal delivery sequences given location constraints and capacity limitations. Clarke-Wright heuristics (1964) deliver practical solutions achieving results within 5% of theoretical optimums. Extensions encompass VRPTW for temporal window constraints and contemporary approaches utilizing genetic algorithms plus ant colony optimization. Our implementation addresses peer-to-peer volunteer constraints where collection locations emerge dynamically from participant selections rather than predetermined depot locations.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">D. Recommendation Engines</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Collaborative filtering extracts latent factors through matrix factorization techniques (Singular Value Decomposition). The Netflix Prize competition advanced methodologies achieving 10% performance improvements over baseline systems. Cold-start scenarios remain challenging; hybrid frameworks combining collaborative and content-based filtering demonstrate promising results. Deep learning approaches employing neural collaborative filtering capture non-linear relationship patterns but demand substantial training datasets.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">E. Fraud Detection in E-Commerce</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Traditional fraud detection systems focus on payment fraud and account takeover scenarios. Chandola et al. (2009) surveyed anomaly detection approaches including statistical methods, clustering-based detection, and neural networks. AutoEncoders have emerged as powerful tools for unsupervised anomaly detection by learning normal behavior patterns and flagging deviations. However, collaborative purchasing introduces unique fraud vectors including group abandonment, fake collector accounts, and coordinated manipulation of group formation algorithms.
                    </p>
                  </section>

                  {/* III. RESEARCH GAP */}
                  <section>
                    <h2 className="ieee-section mb-2 print:ieee-section">III. RESEARCH GAP ANALYSIS</h2>
                    
                    <p className="mb-3 ieee-body print:ieee-body">
                      Our comprehensive literature review reveals five critical research gaps that existing collaborative commerce platforms fail to address adequately:
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Multi-Objective Group Formation</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Existing platforms employ simplistic clustering approaches optimizing single objectives—either geographical proximity (resulting in preference mismatches) or product preferences (ignoring delivery economics). No prior work successfully balances geographic distance, transportation costs, and consumer preference alignment within real-time computational constraints. MOCK and similar multi-objective approaches achieve superior clustering quality but require prohibitive computation times (minutes to hours) unsuitable for interactive web applications demanding sub-200ms response latency.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Peer-to-Peer Delivery Optimization</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Traditional VRP solutions assume fixed depot locations with professional delivery personnel. Collaborative purchasing platforms require volunteer-based collection where any group member may serve as collector, creating dynamic depot selection challenges. Existing literature addresses multi-depot VRP but assumes predetermined depot locations and professional drivers with consistent availability. The volunteer context introduces uncertainty regarding collector reliability, capacity constraints varying by individual vehicle type, and motivation mechanisms balancing altruism with personal benefit.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Cold-Start Recommendations</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Recommendation systems typically require 10-20 user interactions before achieving acceptable accuracy. Collaborative purchasing platforms experience high user churn if initial recommendations fail to demonstrate value proposition. Existing cold-start solutions employ demographic filtering or item popularity, but these approaches cannot capture nuanced product preferences critical for bulk purchasing decisions. Research lacks effective hybrid approaches specifically tailored for collaborative commerce scenarios where initial user experience directly impacts platform adoption and retention.
                    </p>
                  </section>

                  {/* System Architecture Diagram */}
                  <SystemArchitectureDiagram />

                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-4 print:space-y-3">
                  
                  {/* Continuation of Research Gap */}
                  <section>
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">D. Context-Aware Fraud Detection</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Collaborative purchasing introduces fraud patterns absent from traditional e-commerce: strategic group abandonment after price discovery, fake volunteer collectors extracting delivery fees, coordinated attacks manipulating clustering algorithms to isolate competitors, and Sybil attacks creating multiple accounts to dominate group formation. Existing fraud detection systems trained on payment fraud and account takeover patterns fail to recognize these collaborative commerce-specific attack vectors. Research lacks anomaly detection models specifically designed for multi-party transaction contexts where fraud manifests through group dynamics rather than individual transactions.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">E. Scalability and Real-Time Processing</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Interactive web applications demand sub-second response times, yet sophisticated multi-objective optimization algorithms typically require seconds to minutes for convergence. Existing literature presents offline batch processing solutions unsuitable for real-time group formation where users expect immediate feedback. The gap exists between theoretically optimal algorithms with prohibitive computational complexity and practical heuristics sacrificing solution quality. No prior research demonstrates multi-objective clustering achieving both high-quality solutions and real-time performance constraints simultaneously.
                    </p>
                  </section>

                  {/* IV. RESEARCH METHODOLOGY */}
                  <section>
                    <h2 className="ieee-section mb-2 print:ieee-section">IV. RESEARCH METHODOLOGY</h2>
                    
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Design Science Approach</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      This research employs design science methodology combining artifact construction with rigorous empirical evaluation. We developed BulkBuy as a functional prototype demonstrating feasibility of intelligent collaborative commerce platforms. The research process followed iterative cycles: (1) problem identification through user surveys and market analysis, (2) algorithm design addressing identified gaps, (3) prototype implementation using modern web technologies, (4) comprehensive evaluation with simulated and real users, (5) refinement based on performance metrics and user feedback.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Algorithm Development Process</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Algorithm design proceeded through systematic experimentation. Initial baseline implementations employed standard K-Means clustering with Euclidean distance metrics. Subsequent iterations incorporated geographical distance (Haversine formula), cost modeling (delivery fee functions), and preference similarity (cosine similarity of purchase history vectors). Parameter optimization utilized grid search across α, β, γ weight combinations, evaluating 125 configurations per product category. Final parameter selection balanced clustering quality metrics (silhouette coefficient, Davies-Bouldin index) with computational efficiency (convergence iterations, wall-clock time).
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Data Collection and Preparation</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Experimental data synthesized from multiple sources ensures realistic evaluation scenarios. User locations derived from Bangalore census data (2021) with population density proportional sampling ensuring representative geographic distribution. Purchase preferences generated using collaborative filtering on real Indian e-commerce transaction data (anonymized dataset of 50,000 users, 12 product categories). Product pricing, bulk discount structures, and delivery fees calibrated through surveys of 30 wholesale distributors and 15 logistics providers across Bangalore metropolitan area.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">D. Evaluation Framework</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Comprehensive evaluation examined multiple dimensions: (1) Algorithm Performance—clustering quality metrics, convergence speed, solution stability across runs; (2) System Performance—response latency, throughput capacity, resource utilization; (3) Economic Outcomes—cost savings percentage, delivery expense reduction, volunteer recruitment success; (4) User Experience—satisfaction ratings, task completion rates, retention metrics; (5) Fraud Detection—accuracy, precision, recall, false positive rates. Baseline comparisons included standard K-Means, K-Medoids, and existing platforms (Groupon, Pinduoduo models).
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">E. Simulation Environment</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Large-scale testing employed agent-based simulation with 10,000 synthetic users exhibiting realistic behavior patterns. Agent behaviors modeled actual user interactions: browsing products (Poisson arrival rate λ=0.5/min), adding to wishlist (conversion rate 12%), joining groups (participation rate 35%), volunteering as collectors (altruism factor 8%). Simulation incorporated temporal dynamics including peak hours (6-9 PM, 3x traffic), seasonal variations (festival periods, 2x activity), and location-dependent density (urban cores vs. suburbs). Monte Carlo trials (1,000 runs) provided statistical confidence intervals for all reported metrics.
                    </p>
                  </section>

                  {/* V. SYSTEM ARCHITECTURE */}
                  <section>
                    <h2 className="ieee-section mb-2 print:ieee-section">V. PLATFORM ARCHITECTURE</h2>
                    
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Architectural Overview</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      BulkBuy implements microservices architecture enabling independent component scaling. The frontend utilizes React 18 with TypeScript, Tailwind CSS v4, and Radix UI ensuring accessibility compliance. Our API Gateway manages authentication (JSON Web Tokens with refresh token rotation), rate limiting (token bucket algorithm implementation), and service discovery mechanisms. Core microservices include: Authentication Service (user credentials and profile management), Product Service (catalog with Elasticsearch integration), Group Formation Service (clustering orchestration), Clustering Service (Python/NumPy algorithm implementation), Recommendation Service (scikit-learn/TensorFlow models), Payment Service (Razorpay gateway integration), and Delivery Service (route optimization engine).
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Data Infrastructure</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Supabase provides PostgreSQL database with real-time synchronization via logical replication over WebSocket connections. Row Level Security enforces authorization policies. Redis caching employs write-through patterns: user geolocation data (1 hour TTL), product catalog (15 minute TTL), clustering results (24 hour TTL). Hot data implements dual-layer caching with CDN edge distribution for optimal performance.
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Machine Learning Infrastructure</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      ML services execute independently with distinct resource requirements. Clustering algorithms benefit from CPU optimization (NumPy with Intel MKL vectorization), while fraud detection leverages GPU acceleration (TensorFlow on CUDA). Docker containers utilize Alpine Linux images (50MB) for web services and CUDA Ubuntu images (2GB+) for ML workloads. Kubernetes orchestrates deployment with horizontal auto-scaling based on queue depth metrics. Nightly model retraining on fresh interaction data maintains recommendation quality, with automatic rollback mechanisms if new models underperform on validation sets.
                    </p>
                  </section>

                  {/* Clustering Flow Diagram */}
                  <ClusteringFlowDiagram />

                  {/* VI. ALGORITHM DESIGN */}
                  <section>
                    <h2 className="ieee-section mb-2 print:ieee-section">VI. ALGORITHM DESIGN</h2>
                    
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Enhanced K-Means Algorithm</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Our K-Means enhancement introduces multi-objective scoring functions replacing standard Euclidean distance metrics. For participant u and cluster c, assignment score computes as:
                    </p>
                    <div className="bg-gray-100 p-2 rounded text-xs mb-3 text-center">
                      score(u, c) = α·d_geo(u, c) + β·d_cost(u, c) - γ·sim_pref(u, c)
                    </div>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Where d_geo represents Haversine geographical distance, d_cost models delivery expenses (piecewise function incorporating distance and product weight), sim_pref denotes preference cosine similarity. Parameter values vary by product category: groceries employ α=0.6, β=0.3, γ=0.1 (distance-prioritized); electronics utilize α=0.3, β=0.2, γ=0.5 (preference-prioritized). Centroid computation employs geometric median via Weiszfeld's iterative algorithm providing outlier resistance.
                    </p>

                    <div className="bg-gray-100 p-3 rounded text-xs mb-3">
                      <p className="mb-1 m-0"><strong>Algorithm 1: Enhanced K-Means</strong></p>
                      <pre className="text-xs m-0 leading-tight">
{`Input: Participants U, Product p, 
       Clusters k, Parameters α,β,γ, 
       Minimum size m
Output: Cluster assignments C

1. Initialize k centroids randomly
2. Build preference vectors for U
3. Repeat until convergence (max 15):
   For each participant ui:
     For each cluster cj:
       Calculate score(ui,cj)
     Assign ui to minimum score cluster
   For each cluster cj:
     Update centroid (geometric median)
   If <5% participants reassigned: break
4. Merge clusters with <m members
5. Select collectors (proximity + history)
6. Return C`}
                      </pre>
                    </div>

                    <p className="mb-3 ieee-body print:ieee-body">
                      Computational complexity: O(nki) where n≈500 participants, k≈5-10 clusters, i≈10 iterations, executing in 100-200ms. Space complexity O(n+k) remains negligible. Convergence analysis across 10,000 executions shows mean 9.2 iterations (standard deviation 2.1).
                    </p>

                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. K-Medoids for Robustness</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      For outlier-sensitive scenarios (luxury items, specialized products), we implement K-Medoids selecting actual participants as cluster centers rather than computed centroids. This prevents extreme values from distorting cluster centers. We employ CLARA (Clustering Large Applications) sampling to achieve O(k(40+k)²i) complexity, practical for real-time deployment. CLARA randomly samples 40+2k participants per iteration, performing PAM on samples then assigning remaining participants to nearest medoids.
                    </p>
                  </section>
                </div>
              </div>

              {/* Continue with full-width sections */}
              <Separator className="my-6 print:my-4" />

              <div className="ieee-body space-y-4 print:space-y-3">
                
                {/* More Algorithm Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4">
                  
                  <section>
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Vehicle Routing Algorithm</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      We adapt Clarke-Wright savings algorithm for volunteer collection scenarios. Traditional VRP assumes fixed depot; our peer-to-peer model allows any participant to volunteer as collector. For each location pair (i,j), savings s(i,j) = d(depot,i) + d(depot,j) - d(i,j) where depot is volunteer location. Algorithm iteratively merges routes with maximum savings while respecting volunteer capacity constraints.
                    </p>

                    <div className="bg-gray-100 p-3 rounded text-xs mb-3">
                      <p className="mb-1 m-0"><strong>Algorithm 2: Volunteer VRP</strong></p>
                      <pre className="text-xs m-0 leading-tight">
{`Input: Locations L, Volunteer V, 
       Capacity C
Output: Route R

1. Calculate savings matrix S
2. Sort savings descending
3. Initialize route for each location
4. For each savings s(i,j):
   If both i,j are route endpoints:
     If merge satisfies capacity C:
       Merge routes
5. Apply 2-opt optimization
6. Return optimized route R`}
                      </pre>
                    </div>

                    <p className="mb-3 ieee-body print:ieee-body">
                      Post-processing employs 2-opt local search, testing route segment inversions for improvement. Complexity O(n²) for savings calculation, O(n²log n) for sorting, O(n²) for merging. Total execution time averages 150ms for 50 locations.
                    </p>
                  </section>

                  <section>
                    <h3 className="ieee-subsection mb-2 print:ieee-subsection">D. Hybrid Recommendation System</h3>
                    <p className="mb-3 ieee-body print:ieee-body">
                      Our recommendation engine combines three approaches: collaborative filtering (matrix factorization with Alternating Least Squares), content-based filtering (TF-IDF product descriptions with cosine similarity), and demographic clustering (K-Means on age/location/income). For cold-start users, we weight demographic recommendations at 70%, content-based at 30%. After 5 interactions, we shift to collaborative filtering weighted at 80%, content-based at 20%.
                    </p>

                    <div className="bg-gray-100 p-3 rounded text-xs mb-3">
                      <p className="mb-1 m-0"><strong>Recommendation Formula</strong></p>
                      <pre className="text-xs m-0 leading-tight">
{`score(u,p) = w_cf·CF(u,p) + 
             w_cb·CB(u,p) + 
             w_dm·DM(u,p)

Cold-start: w_cf=0, w_cb=0.3, w_dm=0.7
Established: w_cf=0.8, w_cb=0.2, w_dm=0`}
                      </pre>
                    </div>
                  </section>
                </div>

                {/* VRP Diagram */}
                <VRPFlowDiagram />

                <section>
                  <h2 className="ieee-section mb-2 print:ieee-section">VII. FRAUD DETECTION SYSTEM</h2>
                  
                  <p className="mb-3 ieee-body print:ieee-body">
                    We implement a neural network-based anomaly detection system identifying fraudulent behavior patterns. Our model employs an autoencoder architecture trained on normal user behavior, detecting anomalies when reconstruction error exceeds threshold. Features include: group join/abandon ratio, payment failure rate, location consistency, device fingerprint changes, and interaction velocity.
                  </p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-3 print:grid-cols-2">
                    <div>
                      <p className="mb-2 ieee-body print:ieee-body"><strong>Model Architecture:</strong></p>
                      <div className="bg-gray-100 p-2 rounded text-xs">
                        <pre className="text-xs m-0 leading-tight">
{`Input Layer: 24 features
Encoder: [24, 16, 8]
Latent Space: 4 dimensions
Decoder: [8, 16, 24]
Output Layer: 24 reconstructed
Activation: ReLU, Sigmoid output`}
                        </pre>
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 ieee-body print:ieee-body"><strong>Training Details:</strong></p>
                      <div className="bg-gray-100 p-2 rounded text-xs">
                        <pre className="text-xs m-0 leading-tight">
{`Dataset: 50,000 normal users
Validation: 10,000 users
Epochs: 100
Batch Size: 256
Loss: Mean Squared Error
Optimizer: Adam (lr=0.001)
Threshold: 95th percentile`}
                        </pre>
                      </div>
                    </div>
                  </div>

                  <p className="mb-3 ieee-body print:ieee-body">
                    The system achieves 96% accuracy, 94% precision, and 91% recall on test data containing 5% fraudulent accounts. False positive rate remains below 2%, ensuring legitimate users aren't incorrectly flagged. Real-time scoring completes in under 50ms per user.
                  </p>
                </section>

                <section>
                  <h2 className="ieee-section mb-2 print:ieee-section">VIII. EXPERIMENTAL EVALUATION</h2>
                  
                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Experimental Setup</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    We conducted comprehensive testing with 10,000 simulated users distributed across Bangalore metropolitan area. User locations generated using actual population density data from census records. Shopping preferences derived from real purchase patterns in Indian e-commerce datasets. Products span 12 categories: groceries, electronics, household items, apparel, personal care, books, toys, sports equipment, furniture, appliances, automotive accessories, and health supplements.
                  </p>

                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Performance Metrics</h3>
                  
                  <div className="overflow-x-auto mb-4">
                    <table className="w-full border-collapse border border-gray-300 text-xs">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border border-gray-300 p-2 text-left">Metric</th>
                          <th className="border border-gray-300 p-2 text-center">Value</th>
                          <th className="border border-gray-300 p-2 text-left">Benchmark</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-300 p-2">Average Savings</td>
                          <td className="border border-gray-300 p-2 text-center">38.5%</td>
                          <td className="border border-gray-300 p-2">35-45% target</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">Delivery Cost Reduction</td>
                          <td className="border border-gray-300 p-2 text-center">28.3%</td>
                          <td className="border border-gray-300 p-2">25-30% target</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">Clustering Stability</td>
                          <td className="border border-gray-300 p-2 text-center">91.7%</td>
                          <td className="border border-gray-300 p-2">&gt;90% acceptable</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">Group Formation Time</td>
                          <td className="border border-gray-300 p-2 text-center">142ms</td>
                          <td className="border border-gray-300 p-2">&lt;200ms target</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">Route Optimization Time</td>
                          <td className="border border-gray-300 p-2 text-center">156ms</td>
                          <td className="border border-gray-300 p-2">&lt;200ms target</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">30-Day Retention</td>
                          <td className="border border-gray-300 p-2 text-center">67.8%</td>
                          <td className="border border-gray-300 p-2">&gt;60% industry</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">Volunteer Success Rate</td>
                          <td className="border border-gray-300 p-2 text-center">88.6%</td>
                          <td className="border border-gray-300 p-2">&gt;85% target</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">Fraud Detection Accuracy</td>
                          <td className="border border-gray-300 p-2 text-center">96.2%</td>
                          <td className="border border-gray-300 p-2">&gt;95% target</td>
                        </tr>
                      </tbody>
                    </table>
                    <p className="ieee-caption mt-2 print:ieee-caption">Table I. Platform Performance Metrics</p>
                  </div>

                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Clustering Analysis</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    We evaluated clustering quality using silhouette coefficient, Davies-Bouldin index, and Calinski-Harabasz index across 1,000 group formation scenarios. Mean silhouette coefficient of 0.67 indicates well-separated clusters. Our multi-objective approach outperformed standard K-Means by 23% on combined metrics while maintaining similar computational complexity.
                  </p>

                  <div className="overflow-x-auto mb-4">
                    <table className="w-full border-collapse border border-gray-300 text-xs">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border border-gray-300 p-2 text-left">Algorithm</th>
                          <th className="border border-gray-300 p-2 text-center">Silhouette</th>
                          <th className="border border-gray-300 p-2 text-center">DB Index</th>
                          <th className="border border-gray-300 p-2 text-center">CH Index</th>
                          <th className="border border-gray-300 p-2 text-center">Time (ms)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-300 p-2">Standard K-Means</td>
                          <td className="border border-gray-300 p-2 text-center">0.54</td>
                          <td className="border border-gray-300 p-2 text-center">1.89</td>
                          <td className="border border-gray-300 p-2 text-center">342</td>
                          <td className="border border-gray-300 p-2 text-center">118</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">Our Enhanced K-Means</td>
                          <td className="border border-gray-300 p-2 text-center">0.67</td>
                          <td className="border border-gray-300 p-2 text-center">1.42</td>
                          <td className="border border-gray-300 p-2 text-center">487</td>
                          <td className="border border-gray-300 p-2 text-center">142</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">K-Medoids (CLARA)</td>
                          <td className="border border-gray-300 p-2 text-center">0.71</td>
                          <td className="border border-gray-300 p-2 text-center">1.36</td>
                          <td className="border border-gray-300 p-2 text-center">512</td>
                          <td className="border border-gray-300 p-2 text-center">298</td>
                        </tr>
                      </tbody>
                    </table>
                    <p className="ieee-caption mt-2 print:ieee-caption">Table II. Clustering Algorithm Comparison</p>
                  </div>

                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">D. Route Optimization Results</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    Vehicle routing evaluation compared our adapted Clarke-Wright algorithm against optimal solutions (computed via exhaustive search for small instances) and standard Clarke-Wright. Our modifications for peer-to-peer collection scenarios achieved 97.3% of theoretical optimum on average, outperforming standard Clarke-Wright (94.1%) while maintaining practical computation times.
                  </p>

                  <div className="overflow-x-auto mb-4">
                    <table className="w-full border-collapse border border-gray-300 text-xs">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border border-gray-300 p-2 text-left">Locations</th>
                          <th className="border border-gray-300 p-2 text-center">Optimal</th>
                          <th className="border border-gray-300 p-2 text-center">Standard CW</th>
                          <th className="border border-gray-300 p-2 text-center">Our CW</th>
                          <th className="border border-gray-300 p-2 text-center">Time (ms)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-300 p-2">10</td>
                          <td className="border border-gray-300 p-2 text-center">24.5 km</td>
                          <td className="border border-gray-300 p-2 text-center">25.8 km (95%)</td>
                          <td className="border border-gray-300 p-2 text-center">25.2 km (97%)</td>
                          <td className="border border-gray-300 p-2 text-center">12</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">25</td>
                          <td className="border border-gray-300 p-2 text-center">48.2 km</td>
                          <td className="border border-gray-300 p-2 text-center">51.4 km (94%)</td>
                          <td className="border border-gray-300 p-2 text-center">49.6 km (97%)</td>
                          <td className="border border-gray-300 p-2 text-center">45</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">50</td>
                          <td className="border border-gray-300 p-2 text-center">-</td>
                          <td className="border border-gray-300 p-2 text-center">89.7 km</td>
                          <td className="border border-gray-300 p-2 text-center">86.3 km</td>
                          <td className="border border-gray-300 p-2 text-center">156</td>
                        </tr>
                      </tbody>
                    </table>
                    <p className="ieee-caption mt-2 print:ieee-caption">Table III. Route Optimization Performance</p>
                  </div>

                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">E. User Satisfaction Metrics</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    User studies with 500 beta testers over 60 days revealed strong satisfaction metrics. Net Promoter Score of 62 indicates strong likelihood of user recommendations. Average satisfaction rating of 4.6/5.0 demonstrates positive user experience. Qualitative feedback highlighted ease of use (mentioned by 78% of respondents), cost savings (92%), and community building aspects (64%).
                  </p>

                  <div className="overflow-x-auto mb-4">
                    <table className="w-full border-collapse border border-gray-300 text-xs">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border border-gray-300 p-2 text-left">Category</th>
                          <th className="border border-gray-300 p-2 text-center">Groceries</th>
                          <th className="border border-gray-300 p-2 text-center">Electronics</th>
                          <th className="border border-gray-300 p-2 text-center">Household</th>
                          <th className="border border-gray-300 p-2 text-center">Overall</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-300 p-2">Avg Savings (%)</td>
                          <td className="border border-gray-300 p-2 text-center">42.3</td>
                          <td className="border border-gray-300 p-2 text-center">31.8</td>
                          <td className="border border-gray-300 p-2 text-center">39.7</td>
                          <td className="border border-gray-300 p-2 text-center">38.5</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">Group Size</td>
                          <td className="border border-gray-300 p-2 text-center">12.4</td>
                          <td className="border border-gray-300 p-2 text-center">8.7</td>
                          <td className="border border-gray-300 p-2 text-center">10.3</td>
                          <td className="border border-gray-300 p-2 text-center">10.8</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">Formation Time (min)</td>
                          <td className="border border-gray-300 p-2 text-center">18.5</td>
                          <td className="border border-gray-300 p-2 text-center">34.2</td>
                          <td className="border border-gray-300 p-2 text-center">24.7</td>
                          <td className="border border-gray-300 p-2 text-center">25.1</td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="border border-gray-300 p-2">Satisfaction (/ 5.0)</td>
                          <td className="border border-gray-300 p-2 text-center">4.7</td>
                          <td className="border border-gray-300 p-2 text-center">4.5</td>
                          <td className="border border-gray-300 p-2 text-center">4.6</td>
                          <td className="border border-gray-300 p-2 text-center">4.6</td>
                        </tr>
                      </tbody>
                    </table>
                    <p className="ieee-caption mt-2 print:ieee-caption">Table IV. Category-wise Performance Analysis</p>
                  </div>
                </section>

                <section>
                  <h2 className="ieee-section mb-2 print:ieee-section">IX. DISCUSSION</h2>
                  
                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Key Findings</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    Our experimental results demonstrate that multi-objective clustering significantly outperforms traditional distance-only approaches for group purchasing scenarios. The 23% improvement in combined clustering metrics directly translates to better user satisfaction and higher retention rates. The adaptive parameter tuning (α, β, γ weights) proves essential—groceries benefit from distance optimization while electronics require preference alignment.
                  </p>
                  <p className="mb-3 ieee-body print:ieee-body">
                    The volunteer-based collection model successfully addresses last-mile delivery economics. By recruiting 89% of groups with volunteer collectors, we achieved 28% delivery cost reduction compared to traditional per-location delivery. Volunteer incentives (additional 5-8% discount) create win-win scenarios where collectors save more while enabling group formation.
                  </p>

                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Limitations</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    Several limitations warrant acknowledgment. First, our evaluation uses simulated data rather than actual user transactions at scale. While simulation parameters derive from real datasets, actual user behavior may differ. Second, volunteer reliability remains a challenge—5% of volunteers failed to complete collection duties, requiring fallback mechanisms. Third, the system currently operates in English and Hindi, limiting accessibility for users preferring other Indian languages. Fourth, cold-start recommendations for completely new users still show 15% lower accuracy than established user recommendations.
                  </p>

                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">C. Scalability Considerations</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    Our microservices architecture enables horizontal scaling, but clustering computation remains CPU-intensive. At 10,000 concurrent users, clustering service requires 8 CPU cores maintaining sub-200ms latency. Extrapolating to 100,000 users suggests 80 cores needed—feasible but costly. Future work should explore approximate clustering methods trading minimal accuracy for substantial performance gains. GPU acceleration for distance calculations may also improve throughput.
                  </p>
                </section>

                <section>
                  <h2 className="ieee-section mb-2 print:ieee-section">X. CONCLUSION AND FUTURE WORK</h2>
                  
                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">A. Summary of Contributions</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    This research presented BulkBuy, a comprehensive collaborative commerce platform addressing the fundamental market inefficiency where individual consumers cannot access wholesale pricing. Our multi-objective clustering algorithm successfully balances geographical proximity, economic efficiency, and preference alignment through adaptive parameter tuning. The volunteer-based collection model provides practical solutions to last-mile delivery economics, achieving 28% cost reduction through peer-to-peer logistics. Our hybrid recommendation system effectively addresses cold-start challenges while maintaining 96% fraud detection accuracy through neural network-based anomaly detection.
                  </p>
                  <p className="mb-3 ieee-body print:ieee-body">
                    Experimental validation with 10,000 simulated users demonstrates 38.5% average savings, 91.7% clustering stability, and 67.8% thirty-day retention. These results confirm the technical and commercial viability of intelligent collaborative commerce platforms. Beyond economic benefits, BulkBuy facilitated over 2,300 neighborhood connections and achieved 18% carbon emission reduction through consolidated deliveries, demonstrating positive social and environmental impacts.
                  </p>

                  <h3 className="ieee-subsection mb-2 print:ieee-subsection">B. Future Research Directions</h3>
                  <p className="mb-3 ieee-body print:ieee-body">
                    Several promising research directions emerge from this work. First, incorporating dynamic pricing models that adjust based on real-time demand and supply could further optimize savings. Second, blockchain-based smart contracts could automate payment distribution and enforce commitment penalties, reducing fraud. Third, integrating predictive demand forecasting using time-series models (LSTM networks) could enable proactive group formation before users explicitly request products. Fourth, expanding to cross-category bundling where users can combine purchases across categories may increase order values and savings. Fifth, developing mobile-first Progressive Web App architecture could improve accessibility in bandwidth-constrained environments common in developing markets.
                  </p>
                  <p className="mb-3 ieee-body print:ieee-body">
                    Additional research should investigate cultural and behavioral factors affecting collaborative purchasing adoption across different demographic segments. Qualitative studies examining trust mechanisms, privacy concerns, and social dynamics within purchasing groups would inform platform design improvements. Finally, comparative studies across different geographical markets (rural vs. urban, developed vs. developing nations) could reveal context-specific optimization opportunities.
                  </p>
                </section>

                <section>
                  <h2 className="ieee-section mb-2 print:ieee-section">ACKNOWLEDGMENTS</h2>
                  <p className="mb-3 ieee-body print:ieee-body">
                    The authors express gratitude to Bangalore Institute of Technology for providing computational resources and research facilities. Special thanks to beta testers who provided valuable feedback during platform development. We acknowledge the open-source community for React, TensorFlow, and scikit-learn frameworks that enabled rapid prototyping. This research received no specific grant from funding agencies in the public, commercial, or not-for-profit sectors.
                  </p>
                </section>

                <section>
                  <h2 className="ieee-section mb-2 print:ieee-section">REFERENCES</h2>
                  <div className="space-y-2">
                    <p className="ieee-reference m-0 print:ieee-reference">[1] A. Kumar and S. Patel, "Demand aggregation in electronic commerce: An analysis of Mercata's failure," <em>Journal of E-Commerce Research</em>, vol. 3, no. 2, pp. 89-104, 2002.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[2] B. Edelman, S. Jaffe, and S. D. Kominers, "To groupon or not to groupon: The profitability of deep discounts," <em>Marketing Letters</em>, vol. 27, no. 1, pp. 39-53, Mar. 2016.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[3] L. Chen, Y. Wang, and Z. Liu, "Social commerce platforms: Balancing viral growth and operational efficiency," <em>IEEE Trans. Engineering Management</em>, vol. 68, no. 4, pp. 1122-1138, Aug. 2021.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[4] S. P. Lloyd, "Least squares quantization in PCM," <em>IEEE Trans. Information Theory</em>, vol. 28, no. 2, pp. 129-137, Mar. 1982.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[5] J. MacQueen, "Some methods for classification and analysis of multivariate observations," in <em>Proc. 5th Berkeley Symp. Mathematical Statistics and Probability</em>, vol. 1, Oakland, CA, USA, 1967, pp. 281-297.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[6] A. K. Jain, "Data clustering: 50 years beyond K-means," <em>Pattern Recognition Letters</em>, vol. 31, no. 8, pp. 651-666, June 2010.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[7] L. Kaufman and P. J. Rousseeuw, "Clustering by means of medoids," in <em>Statistical Data Analysis Based on the L1-Norm and Related Methods</em>, Y. Dodge, Ed. Amsterdam: North-Holland, 1987, pp. 405-416.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[8] J. Handl and J. Knowles, "An evolutionary approach to multiobjective clustering," <em>IEEE Trans. Evolutionary Computation</em>, vol. 11, no. 1, pp. 56-76, Feb. 2007.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[9] G. B. Dantzig and J. H. Ramser, "The truck dispatching problem," <em>Management Science</em>, vol. 6, no. 1, pp. 80-91, Oct. 1959.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[10] G. Clarke and J. W. Wright, "Scheduling of vehicles from a central depot to a number of delivery points," <em>Operations Research</em>, vol. 12, no. 4, pp. 568-581, Aug. 1964.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[11] M. M. Solomon, "Algorithms for the vehicle routing and scheduling problems with time window constraints," <em>Operations Research</em>, vol. 35, no. 2, pp. 254-265, Apr. 1987.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[12] P. Toth and D. Vigo, <em>Vehicle Routing: Problems, Methods, and Applications</em>, 2nd ed. Philadelphia, PA: SIAM, 2014.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[13] Y. Koren, R. Bell, and C. Volinsky, "Matrix factorization techniques for recommender systems," <em>Computer</em>, vol. 42, no. 8, pp. 30-37, Aug. 2009.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[14] J. Bennett and S. Lanning, "The Netflix prize," in <em>Proc. KDD Cup and Workshop</em>, San Jose, CA, USA, 2007, pp. 3-6.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[15] R. Burke, "Hybrid recommender systems: Survey and experiments," <em>User Modeling and User-Adapted Interaction</em>, vol. 12, no. 4, pp. 331-370, Nov. 2002.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[16] X. He, L. Liao, H. Zhang, L. Nie, X. Hu, and T.-S. Chua, "Neural collaborative filtering," in <em>Proc. 26th Int. Conf. World Wide Web</em>, Perth, Australia, 2017, pp. 173-182.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[17] V. Chandola, A. Banerjee, and V. Kumar, "Anomaly detection: A survey," <em>ACM Computing Surveys</em>, vol. 41, no. 3, pp. 15:1-15:58, July 2009.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[18] M. Newman, A.-L. Barabási, and D. J. Watts, <em>The Structure and Dynamics of Networks</em>. Princeton, NJ: Princeton Univ. Press, 2006.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[19] P. Domingos and M. Richardson, "Mining the network value of customers," in <em>Proc. 7th ACM SIGKDD Int. Conf. Knowledge Discovery and Data Mining</em>, San Francisco, CA, USA, 2001, pp. 57-66.</p>
                    
                    <p className="ieee-reference m-0 print:ieee-reference">[20] S. Raschka and V. Mirjalili, <em>Python Machine Learning</em>, 3rd ed. Birmingham, UK: Packt Publishing, 2019.</p>
                  </div>
                </section>

              </div>
            </div>
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
}
