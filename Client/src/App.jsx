import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

import "./App.css";

function App() {
  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <img src="/bonLogo.png" alt="RichCook" className="logo" />
          <span>RichCook</span>
        </div>

        <nav>
          <a href="#accueil">Accueil</a>
          <a href="#recettes">Recettes</a>
          <a href="#cuisines">Mes cuisines</a>
          <button className="btn-secondary">Connexion</button>
        </nav>
      </header>

      <main>
        <section className="hero" id="accueil">
          <div className="hero-text">
            <span className="badge">Cuisine mieux, gaspille moins</span>

            <h1>
              Cuisinez avec
              <span> ce que vous avez déjà.</span>
            </h1>

            <p>
              RichCook vous aide à gérer vos ingrédients, partager une cuisine
              avec vos proches et découvrir des recettes adaptées à votre
              inventaire.
            </p>

            <div className="hero-buttons">
              <button className="btn-primary">Commencer</button>
              <button className="btn-outline">Découvrir les recettes</button>
            </div>
          </div>

          <div className="hero-card">
            <h3>Dans votre cuisine</h3>

            <div className="ingredients">
              <div className="ingredient">
                <span>🍅</span>
                <p>Tomates</p>
                <strong>4</strong>
              </div>

              <div className="ingredient">
                <span>🥚</span>
                <p>Œufs</p>
                <strong>6</strong>
              </div>

              <div className="ingredient">
                <span>🧀</span>
                <p>Fromage</p>
                <strong>250 g</strong>
              </div>
            </div>

            <div className="suggestion">
              <small>Recette suggérée</small>
              <h4>Omelette aux tomates</h4>
              <p>Vous avez déjà presque tous les ingrédients.</p>
            </div>
          </div>
        </section>

        <section className="features">
          <div className="feature-card">
            <div className="icon green">🥬</div>
            <h3>Gérez vos ingrédients</h3>
            <p>
              Gardez facilement un œil sur les aliments disponibles dans votre
              cuisine.
            </p>
          </div>

          <div className="feature-card">
            <div className="icon yellow">🍝</div>
            <h3>Trouvez des recettes</h3>
            <p>
              Découvrez des idées de repas selon les ingrédients que vous avez
              déjà.
            </p>
          </div>

          <div className="feature-card">
            <div className="icon red">👥</div>
            <h3>Cuisinez ensemble</h3>
            <p>
              Partagez une cuisine avec vos amis, votre famille ou vos
              colocataires.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;