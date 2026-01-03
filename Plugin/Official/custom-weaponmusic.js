
/*--------------------------------------------------------------------------
  
  特定の武器で戦闘した場合にBGMを変更します。
    
  使用方法:
  武器のカスタムパラメータに{musicId: 0, isRuntimeMusic: false}のように設定します。
  この場合は、オリジナルのIDが0のBGMが再生されます。
  falseをtrueにすると、ランタイムのBGMになります。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/15  説明文を修正
  2017/06/10  公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = BattleMusicControl._getBattleMusicData;
BattleMusicControl._getBattleMusicData = function(battleTable) {
	var isRuntime;
	var data = alias1.call(this, battleTable);
	var battleObject = battleTable.getBattleObject();
	var attackInfo = battleObject.getAttackInfo();
	var weapon = BattlerChecker.getRealBattleWeapon(attackInfo.unitSrc);
	
	if (typeof weapon.custom.musicId === 'undefined') {
		return data;
	}
	
	if (typeof weapon.custom.isRuntimeMusic === 'undefined') {
		isRuntime = false;
	}
	else {
		isRuntime = weapon.custom.isRuntimeMusic;
	}
	
	data.handle = root.createResourceHandle(isRuntime, weapon.custom.musicId, 0, 0, 0);
	data.isNew = false;
	
	return data;
};

})();
