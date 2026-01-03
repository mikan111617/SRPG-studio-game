
/*--------------------------------------------------------------------------
  
  クラスがクリティカルボーナスを手に入れるように実装します。
    
  使用方法:
  クラスのカスタムパラメータに{crt: 30}のように設定します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/06/08 CriticalCalculator.calculateSingleCriticalからAbilityCalculator.getCriticalに変更
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = AbilityCalculator.getCritical;
AbilityCalculator.getCritical = function(unit, weapon) {
	var percent = alias1.call(this, unit, weapon);
	var cls = unit.getClass();
	
	// カスタムパラメータにcrtが存在し、数値が設定されているか調べる
	if (typeof cls.custom.crt !== 'number') {
		return percent;
	}
	
	if (percent < 0) {
		percent = cls.custom.crt;
	}
	else {
		percent += cls.custom.crt;
	}
	
	return percent;
};

})();
