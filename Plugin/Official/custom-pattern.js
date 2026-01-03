
/*--------------------------------------------------------------------------
  
  ランダム移動するAIパターンを実装します。
    
  使用方法:
  敵ユニットの行動パターンでカスタムを選択し、
  キーワードにOfficial_Randomを設定します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = AutoActionBuilder.buildCustomAction;
AutoActionBuilder.buildCustomAction = function(unit, autoActionArray, keyword) {
	var x, y, combination, arr, count, index, simulator;
	
	if (keyword !== 'Official_Random') {
		return alias1.call(this, unit, autoActionArray, keyword);
	}
	
	simulator = root.getCurrentSession().createMapSimulator();
	simulator.startSimulation(unit, ParamBonus.getMov(unit));
	
	arr = simulator.getSimulationIndexArray();
	count = arr.length;
	index = root.getRandomNumber() % count;
	
	x = CurrentMap.getX(arr[index]);
	y = CurrentMap.getY(arr[index]);
	
	combination = CombinationManager.getMoveCombination(unit, x, y);
	if (combination.cource.length !== 0) {
		this._pushMove(unit, autoActionArray, combination);
	}
	
	this._pushWait(unit, autoActionArray, combination);
	
	return true;
};

})();
