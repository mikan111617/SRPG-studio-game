
/*--------------------------------------------------------------------------
  
  特定の武器で戦闘した場合に戦闘背景を変更します。
    
  使用方法:
  武器のカスタムパラメータに{battleBackgroundId: 0, isRuntimeBattleBackground: false}のように設定します。
  この場合は、オリジナルのIDが0の戦闘背景が表示されます。
  falseをtrueにすると、ランタイムの戦闘背景になります。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/26  公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = BaseAttackInfoBuilder._getBackgroundImage;
BaseAttackInfoBuilder._getBackgroundImage = function(attackParam, terrain, terrainLayer) {
	var weapon, list;
	var weaponSrc = BattlerChecker.getRealBattleWeapon(attackParam.unit);
	var weaponDest = BattlerChecker.getRealBattleWeapon(attackParam.targetUnit);
	
	if (weaponSrc !== null && typeof weaponSrc.custom.battleBackgroundId !== 'undefined') {
		weapon = weaponSrc;
	}
	else if (weaponDest !== null && typeof weaponDest.custom.battleBackgroundId !== 'undefined') {
		weapon = weaponDest;
	}
	else {
		return alias1.call(this, attackParam, terrain, terrainLayer);
	}
	
	list = root.getBaseData().getGraphicsResourceList(GraphicsType.BATTLEBACK, weapon.custom.isRuntimeBattleBackground);
	
	return list.getCollectionDataFromId(weapon.custom.battleBackgroundId, 0);
};

})();
