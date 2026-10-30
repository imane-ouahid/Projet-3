import { useEffect, useState } from "react";

export default function Recettes({onOuvrirRecette}){

const [recettes,setRecettes]=useState([]);
const [recettesAffichees,setRecettesAffichees]=useState([]);
const [chargement,setChargement]=useState(true);
const [erreur,setErreur]=useState("");
const [filtre,setFiltre]=useState("toutes");


async function chargerToutesRecettes(){
try{

const response =
await fetch(
"/api/recettes",
{
credentials:"include"
}
);


if(!response.ok){
throw new Error(
"Impossible de charger les recettes."
);
}


const data =
await response.json();


setRecettes(
data.recettes
);


setRecettesAffichees(
data.recettes
);

}catch(error){
setErreur(error.message);
}

}


async function chargerInventaire(){
try{

const response =
await fetch(
"/api/recettes?inventaire=true",
{
credentials:"include"
}
);

if(!response.ok){
throw new Error(
"Impossible de charger les recettes avec votre inventaire."
);
}

const data =
await response.json();

setRecettesAffichees(
data.recettes
);

}catch(error){
setErreur(error.message);
}
}

useEffect(()=>{
async function charger(){
await chargerToutesRecettes();
setChargement(false);
}
charger();
},[]);

function changerFiltre(type){
setFiltre(type);
setErreur("");

if(type==="toutes"){
setRecettesAffichees(
recettes
);
}

if(type==="inventaire"){
chargerInventaire();
}
}

function couperTexte(text){
if(!text)
return "Aucune description";
return text.length>140
? text.substring(0,140)+"..."
:text;

}

if(chargement){
return(
<div className="rc-wrap rc-page">
<p>
Chargement des recettes...
</p>
</div>
)
}


return(

<div className="rc-wrap rc-page">
<h1 className="rc-title">
Recettes
</h1>

<p className="rc-subtitle">
Découvrez des recettes selon vos ingrédients.
</p>

<div className="rc-row-wrap rc-mb-24">
<button

className={
filtre==="toutes"
?"rc-btn rc-btn--primary"
:"rc-btn rc-btn--soft"
}

onClick={()=>changerFiltre("toutes")}

>

Toutes les recettes

</button>

<button

className={
filtre==="inventaire"
?"rc-btn rc-btn--primary"
:"rc-btn rc-btn--soft"
}

onClick={()=>changerFiltre("inventaire")}

>

Avec mon inventaire

</button>


</div>


{
erreur &&

<div className="rc-alert rc-alert--error">

{erreur}

</div>

}


<div className="rc-grid rc-grid-3">

{
recettesAffichees.map(recette=>(

<article

key={recette.id}

className="rc-card rc-recipe"

>

<div className="rc-recipe__cover">

🍳

</div>

<div className="rc-recipe__body">


<h3>

{recette.nom}

</h3>

<p className="rc-tiny">

{recette.portions} portions

{" · "}

{recette.categorie}

</p>

<p className="rc-muted">

{couperTexte(recette.description)}

</p>

<button

className="rc-btn rc-btn--soft rc-w-full"

onClick={()=>
onOuvrirRecette(recette.id)
}

>

Voir la recette

</button>

</div>

</article>

))

}

</div>

</div>

);

}
