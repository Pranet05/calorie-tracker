import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  useEffect(() => {
    document.title = "Calorie Tracker";
  }, []);

  const [foods, setFoods] = useState([]);
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [activeTab, setActiveTab] = useState('home');

  const [animateChart, setAnimateChart] = useState(false);
  
  // NEW: Completely hides the UI until the 2.5s splash animation finishes
  const [showUI, setShowUI] = useState(false);

  const [gender, setGender] = useState('male');
  const [age, setAge] = useState(20);
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(75);
  const [activity, setActivity] = useState(1.55);

  const [calorieGoal, setCalorieGoal] = useState(2500);
  const proteinRatio = 1.5; 
  const dynamicProteinGoal = Math.round(weight * proteinRatio);

  // Trigger the UI to mount after the splash logo settles
  useEffect(() => {
    const timer = setTimeout(() => setShowUI(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let bmr = (10 * weight) + (6.25 * height) - (5 * age);
    bmr = gender === 'male' ? bmr + 5 : bmr - 161;
    const tdee = Math.round(bmr * activity);
    setCalorieGoal(tdee);
  }, [gender, age, height, weight, activity]);

  useEffect(() => {
    if (activeTab === 'stats') {
      const timer = setTimeout(() => setAnimateChart(true), 50);
      return () => clearTimeout(timer);
    } else {
      setAnimateChart(false);
    }
  }, [activeTab]);

  const handleAddFood = (e) => {
    e.preventDefault();
    if (!foodName || !calories) return;
    const newFood = { id: Date.now(), name: foodName, calories: parseInt(calories, 10), protein: parseInt(protein || 0, 10) };
    setFoods([newFood, ...foods]);
    setFoodName(''); setCalories(''); setProtein('');
  };

  const addQuickFood = (name, cals, pro) => {
    setFoods([{ id: Date.now(), name, calories: cals, protein: pro }, ...foods]);
  };

  const deleteFood = (id) => {
    setFoods(foods.filter(food => food.id !== id));
  };

  const totalCalories = foods.reduce((sum, food) => sum + food.calories, 0);
  const totalProtein = foods.reduce((sum, food) => sum + food.protein, 0);
  const proteinProgress = Math.min((totalProtein / dynamicProteinGoal) * 100, 100);
  const maxCalories = foods.length > 0 ? Math.max(...foods.map(f => f.calories)) : 1;

  const remainingCalories = calorieGoal - totalCalories;
  const isOverLimit = remainingCalories < 0;

  const ringCircumference = 503;
  const ringDashOffset = ringCircumference - (proteinProgress / 100) * ringCircumference;

  const renderContent = () => {
    if (activeTab === 'stats') {
      return (
        <div className="view-container full-page-stats">
          <div className="stats-header slide-in-bottom" style={{ animationDelay: '0.1s' }}>
            <h2 className="massive-title">Calorie Distribution.</h2>
            
            <div className="stats-summary-cards">
              <div className="stat-card-mini slide-in-bottom" style={{ animationDelay: '0.2s' }}>
                <span>Daily Goal</span>
                <h3>{calorieGoal} <small>kcal</small></h3>
              </div>
              <div className="stat-card-mini slide-in-bottom" style={{ animationDelay: '0.3s' }}>
                <span>Consumed</span>
                <h3>{totalCalories} <small>kcal</small></h3>
              </div>
              <div className={`stat-card-mini ${isOverLimit ? 'overage' : 'remaining'} slide-in-bottom`} style={{ animationDelay: '0.4s' }}>
                <span>{isOverLimit ? 'Over Limit By' : 'Remaining Target'}</span>
                <h3>{Math.abs(remainingCalories)} <small>kcal</small></h3>
              </div>
            </div>
          </div>

          <div className="stats-content-grid">
            <div className="stats-card chart-card slide-in-bottom" style={{ animationDelay: '0.5s' }}>
              <h3 className="card-sub-heading">Calorie Breakdown</h3>
              {foods.length === 0 ? (
                 <p className="empty-text">Add food to see your chart!</p>
              ) : (
                 <div className="clean-chart-area">
                   <div className="chart-grid">
                     <div className="grid-line"><span>{maxCalories}</span></div>
                     <div className="grid-line"><span>{Math.round(maxCalories * 0.75)}</span></div>
                     <div className="grid-line"><span>{Math.round(maxCalories * 0.5)}</span></div>
                     <div className="grid-line"><span>{Math.round(maxCalories * 0.25)}</span></div>
                     <div className="grid-line"><span>0</span></div>
                   </div>

                   <div className="chart-bars-container">
                     {foods.map((food, index) => {
                       const heightPercentage = Math.max((food.calories / maxCalories) * 100, 5);
                       return (
                         <div key={food.id} className="clean-bar-wrapper">
                           <div className="clean-bar-track">
                             <div 
                               className="clean-bar-fill" 
                               style={{ 
                                 height: animateChart ? `${heightPercentage}%` : '0%',
                                 // Delayed slightly so they grow AFTER the card slides up
                                 transitionDelay: `${0.6 + (index * 0.1)}s` 
                               }}
                             >
                               <span className="clean-bar-tooltip">{food.calories} kcal</span>
                             </div>
                           </div>
                           <span className="clean-bar-label">{food.name.substring(0, 8)}..</span>
                         </div>
                       );
                     })}
                   </div>
                 </div>
              )}
            </div>

            <div className="stats-card macro-card slide-in-bottom" style={{ animationDelay: '0.6s' }}>
              <h3 className="card-sub-heading">Protein Intake</h3>
              <div className="macro-ring-wrapper">
                <svg className="macro-ring" width="220" height="220" viewBox="0 0 200 200">
                  <circle className="ring-bg" cx="100" cy="100" r="80" />
                  <circle 
                    className="ring-fill" 
                    cx="100" cy="100" r="80" 
                    style={{ 
                      strokeDasharray: ringCircumference, 
                      strokeDashoffset: animateChart ? ringDashOffset : ringCircumference,
                      transitionDelay: `0.7s`
                    }} 
                  />
                </svg>
                <div className="ring-content">
                  <h2>{totalProtein}<span>g</span></h2>
                  <p>of {dynamicProteinGoal}g</p>
                </div>
              </div>
              <div className="macro-details">
                <p>Meeting your protein goal is essential for maintaining and building muscle.</p>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div className="home-layout">
        <div className="hero-section">
          <p className="app-subtitle slide-in-bottom" style={{ animationDelay: '0.1s' }}>
            Build your profile to calculate your daily metabolic needs.
          </p>
          
          <div className="calculator-grid">
            <div className="calc-card full-width slide-in-bottom" style={{ animationDelay: '0.2s' }}>
              <div className="badge">1</div>
              <h4>What is your sex?</h4>
              <div className="toggle-group">
                <button className={gender === 'male' ? 'active' : ''} onClick={() => setGender('male')}>👨 Male</button>
                <button className={gender === 'female' ? 'active' : ''} onClick={() => setGender('female')}>👩 Female</button>
              </div>
            </div>
            <div className="calc-card slide-in-bottom" style={{ animationDelay: '0.3s' }}>
              <div className="badge">2</div>
              <h4>Age (Years)</h4>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div className="calc-card slide-in-bottom" style={{ animationDelay: '0.4s' }}>
              <div className="badge">3</div>
              <h4>Height (cm)</h4>
              <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
            </div>
            <div className="calc-card slide-in-bottom" style={{ animationDelay: '0.5s' }}>
              <div className="badge">4</div>
              <h4>Weight (kg)</h4>
              <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
            </div>
            <div className="calc-card full-width slide-in-bottom" style={{ animationDelay: '0.6s' }}>
              <div className="badge">5</div>
              <h4>Activity Level</h4>
              <div className="toggle-group activity-group">
                <button className={activity === 1.2 ? 'active' : ''} onClick={() => setActivity(1.2)}>Light</button>
                <button className={activity === 1.55 ? 'active' : ''} onClick={() => setActivity(1.55)}>Active</button>
                <button className={activity === 1.725 ? 'active' : ''} onClick={() => setActivity(1.725)}>Very Active</button>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <section className="main-card slide-in-bottom" style={{ animationDelay: '0.2s' }}>
            <div className="card-header"><span className="card-label">YOUR DAILY TARGET</span></div>
            <div className="card-balance">
              <h1>{totalCalories} <span className="unit">/ {calorieGoal} kcal</span></h1>
              <p>Total Consumed Today</p>
            </div>
            <div className="card-footer">
              <div className="macro-info">
                <span>Protein Track</span>
                <span>{totalProtein}g / {dynamicProteinGoal}g</span>
              </div>
              <div className="progress-bg"><div className="progress-fill" style={{ width: `${proteinProgress}%` }}></div></div>
            </div>
          </section>

          <section className="quick-actions slide-in-bottom" style={{ animationDelay: '0.3s' }}>
            <div className="section-header"><h3 className="section-title">Quick Add</h3></div>
            <div className="quick-grid">
              <div className="quick-item" onClick={() => addQuickFood('Whey Scoop', 120, 24)}><div className="quick-icon">🥛</div><span>Whey</span></div>
              <div className="quick-item" onClick={() => addQuickFood('Boiled Eggs', 140, 12)}><div className="quick-icon">🥚</div><span>Eggs</span></div>
              <div className="quick-item" onClick={() => addQuickFood('Chicken', 165, 31)}><div className="quick-icon">🍗</div><span>Chicken</span></div>
              <div className="quick-item" onClick={() => addQuickFood('Banana', 105, 1)}><div className="quick-icon">🍌</div><span>Banana</span></div>
            </div>
          </section>

          <form className="custom-add-form slide-in-bottom" style={{ animationDelay: '0.4s' }} onSubmit={handleAddFood}>
            <input type="text" placeholder="Custom Food Name" value={foodName} onChange={(e) => setFoodName(e.target.value)} required />
            <div className="form-row">
              <input type="number" placeholder="kcal" value={calories} onChange={(e) => setCalories(e.target.value)} required min="0" />
              <input type="number" placeholder="Pro (g)" value={protein} onChange={(e) => setProtein(e.target.value)} min="0" />
              <button type="submit" className="submit-btn">+</button>
            </div>
          </form>

          <section className="activity-panel slide-in-bottom" style={{ animationDelay: '0.5s' }}>
            <div className="section-header">
              <h3 className="section-title">Recent Log</h3>
              <span className="item-count">{foods.length} items</span>
            </div>
            <div className="activity-list">
              {foods.length === 0 ? <p className="empty-text">No food logged yet!</p> : null}
              {foods.map((food) => (
                <div key={food.id} className="activity-item">
                  <div className="activity-icon">🍽️</div>
                  <div className="activity-details">
                    <h4>{food.name}</h4><p>{food.protein}g protein</p>
                  </div>
                  <div className="activity-actions">
                    <div className="activity-amount">+{food.calories} kcal</div>
                    <button className="delete-btn" onClick={() => deleteFood(food.id)}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  };

  return (
    <div className="app-layout">
      {/* 1. Logo runs immediately */}
      <h1 className="splash-logo">Calorie Tracker.</h1>

      {/* 2. Content ONLY spawns after the 2.5s timer is finished */}
      {showUI && (
        <>
          <div className="dynamic-island-container fade-in-top">
            <nav className="dynamic-island">
              <div className="island-pill"></div>
              <div className="island-menu">
                <button className={activeTab === 'home' ? 'active' : ''} onClick={() => setActiveTab('home')}>🏠 Home</button>
                <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => setActiveTab('stats')}>📊 Stats</button>
              </div>
            </nav>
          </div>

          <main className="main-area">
            <div className="content-wrapper">
              {renderContent()}
            </div>
          </main>
        </>
      )}
    </div>
  );
}

export default App;