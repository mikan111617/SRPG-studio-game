
/*--------------------------------------------------------------------------
  
  特定のステートを所持している場合に、敵から狙われやすくなります。
    
  使用方法:
  ステートのカスタムパラメータに{score: 30}のように設定します。
  scoreの値が高いほど的に狙われやすくなります。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = BaseAIScorer._getPlusScore;
BaseAIScorer._getPlusScore = function(unit, combination) {
	var score = alias1.call(this, unit, combination);
	
	return score + getScore(combination.targetUnit);
};

function getScore(unit) {
	var i, list, count, turnState, state;
	var d = 0;
	
	if (unit === null) {
		return d;
	}
	
	list = unit.getTurnStateList();
	count = list.getCount();
	for (i = 0; i < count; i++) {
		turnState = list.getData(i);
		state = turnState.getState();
		if (typeof state.custom.score !== 'undefined') {
			d += state.custom.score;
		}
	}
	
	return d;
}

})();
