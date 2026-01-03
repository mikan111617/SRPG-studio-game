
/*--------------------------------------------------------------------------
  
  移動後に移動力が下がる武器を装備できないようにします。
  
  例：
  移動力補正0の武器Aと移動力補正-3の武器Bをユニットは所持しているものとする。
  ユニットの移動力は9であり、ユニットは武器Aを装備し、武器Bを所持している。
  この場合、ユニットが7歩以上移動した場合は、武器Bを装備することはできない。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/07/03 行動型の不具合を修正
  2017/07/01 待機型の不具合を修正
  2017/06/30 敵側の処理を追加
  2015/06/17 判定不具合を修正
  2015/06/10 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = ItemControl.isWeaponAvailable;
ItemControl.isWeaponAvailable = function(unit, item) {
	var unitMov, weaponMov;
	
	if (!alias1.call(this, unit, item)) {
		return false;
	}
	
	weaponMov = item.getParameterBonus().getAssistValue(ParamType.MOV);
	if (weaponMov >= 0) {
		// 移動力を下げない場合は装備できる
		return true;
	}
	
	// 比較しやすいようにweaponMovをプラスの値にする
	weaponMov *= -1;
	
	// ユニットの移動力(武器考慮なし)から消費移動力(何歩進んだか)を引く。
	// unitMovには、ユニットが後何歩移動できるかが格納される。
	unitMov = ParamBonus.getBonusFromWeapon(unit, ParamType.MOV, null) - unit.getMostResentMov();
	
	// weaponMovが3の場合は、移動力を3低下させる意味になる。
	// unitMovが2であれば移動力が足りないということになる。
	return unitMov >= weaponMov;
};

var alias2 = CombinationCollector.Weapon.collectCombination;
CombinationCollector.Weapon.collectCombination = function(misc) {
	this._defMov = ParamBonus.getBonusFromWeapon(misc.unit, ParamType.MOV, null);
	
	misc.simulatorArray = [];
	misc.simulatorArray[0] = misc.simulator;
	
	alias2.call(this, misc);
	
	misc.simulator = misc.simulatorArray[0];
};

var alias3 = CombinationCollector.Weapon._checkSimulator;
CombinationCollector.Weapon._checkSimulator = function(misc) {
	var i, simulator, mov, count;
	
	alias3.call(this, misc);
	
	if (typeof misc.isApproach === 'undefined' || !misc.isApproach) {
		return;
	}
	
	mov = misc.item.getParameterBonus().getAssistValue(ParamType.MOV);
	
	count = misc.simulatorArray.length;
	for (i = 0; i < count; i++) {
		if (misc.simulator.getAreaValue() === this._defMov + mov) {
			misc.simulator = misc.simulatorArray[i];
			return;
		}
	}
	
	// 目的の範囲のsimulatorは存在しないから新しく作成する
	simulator = root.getCurrentSession().createMapSimulator();
	simulator.startSimulation(misc.unit, this._defMov + mov);
	
	misc.simulatorArray.push(simulator);
	
	misc.simulator = simulator;
};

var alias4 = CombinationBuilder.createApproachCombinationArray;
CombinationBuilder.createApproachCombinationArray = function(misc) {
	misc.isApproach = true;
	return alias4.call(this, misc);
};

var alias5 = CombinationBuilder.createBlockCombinationArray;
CombinationBuilder.createBlockCombinationArray = function(misc) {
	misc.isApproach = true;
	return alias5.call(this, misc);
};

var alias6 = CombinationBuilder.createMoveCombinationArray;
CombinationBuilder.createMoveCombinationArray = function(misc) {
	misc.isApproach = false;
	return alias6.call(this, misc);
};

var alias7 = CombinationBuilder.createWaitCombinationArray;
CombinationBuilder.createWaitCombinationArray = function(misc) {
	misc.isApproach = false;
	return alias7.call(this, misc);
};

})();
