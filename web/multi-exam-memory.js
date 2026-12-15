(function(root){'use strict';
// FSRS-5 forgetting curve only; not a complete FSRS scheduler.
function retention(elapsedDays,stabilityDays){if(!Number.isFinite(elapsedDays)||elapsedDays<0||!Number.isFinite(stabilityDays)||stabilityDays<=0)throw Error('Invalid memory parameters');return Math.pow(1+(19/81)*(elapsedDays/stabilityDays),-.5);}
function interval(stabilityDays,target=.9){if(!Number.isFinite(stabilityDays)||stabilityDays<=0||!Number.isFinite(target)||target<.7||target>.99)throw Error('Invalid scheduling parameters');return stabilityDays*(Math.pow(target,-2)-1)/(19/81);}
root.BILVIONMEMORY34=Object.freeze({retention,interval});
})(globalThis);
